export const scoreTarget=80;
const mean=([yes,no])=>yes/(yes+no);
const sum=values=>values.reduce((total,n)=>total+n,0);

export function topicSimilarity(a,b) {
  if(a.trim().toLowerCase()===b.trim().toLowerCase()) return 1;
  const tokens=text=>new Set(text.toLowerCase().match(/[a-z0-9]{4,}/g)??[]);
  const left=tokens(a),right=tokens(b);
  const matches=[...left].filter(word=>right.has(word)).length;
  return matches>=2?matches/new Set([...left,...right]).size:0;
}

function betaCount(rows,isSuccess,prior,weight) {
  const counts=[...prior];
  for(const row of rows) counts[isSuccess(row)?0:1]+=weight(row);
  return counts;
}

export function expectedMarks({marks,type},pAttempt,pCorrect) {
  const deduction=type==='MCQ'?marks/3:0;
  return pAttempt*(pCorrect*marks-(1-pCorrect)*deduction);
}

export function scoreModel(blueprint,observations) {
  const groups=new Map();
  for(const {subject,type} of blueprint) {
    if(groups.has(subject+'|'+type)) continue;
    const related=observations.filter(row=>row.subject===subject||row.type===type);
    const weights=row=>(row.subject===subject?(row.type===type?1:.55):.07)*(row.weight??1);
    groups.set(subject+'|'+type,{
      attempt:betaCount(related,row=>row.answered,[4,1],weights),
      correct:betaCount(related.filter(row=>row.answered),row=>row.earned===row.possible,[2,1],weights)
    });
  }
  // Each skill distribution is shrunk to the broader subject/type estimate.
  const items=blueprint.map(q=>{
    const group=groups.get(q.subject+'|'+q.type);
    const related=observations.filter(row=>row.subject===q.subject&&topicSimilarity(row.skill,q.skill)>=.5);
    const weight=row=>topicSimilarity(row.skill,q.skill)*(row.weight??1);
    const tried=related.filter(row=>row.answered);
    const localAttempt=betaCount(related,row=>row.answered,[1,1],weight);
    const localCorrect=betaCount(tried,row=>row.earned===row.possible,[1,1],weight);
    const wA=related.length/(related.length+6), wC=tried.length/(tried.length+6);
    const pa=(1-wA)*mean(group.attempt)+wA*mean(localAttempt);
    const pc=(1-wC)*mean(group.correct)+wC*mean(localCorrect);
    return {...q,group,localAttempt,localCorrect,wA,wC,pa,pc,expected:expectedMarks(q,pa,pc)};
  });
  return {items,groups};
}

function random(seed) {
  let state=seed>>>0;
  return ()=>{
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return (state+.5)/2**32;
  };
}

function gamma(shape,draw) {
  // All prior shape parameters are at least one.
  const d=shape-1/3,c=1/Math.sqrt(9*d);
  for(;;) {
    const x=Math.sqrt(-2*Math.log(draw()))*Math.cos(2*Math.PI*draw());
    const root=1+c*x;
    if(root<=0) continue;
    const v=root**3,u=draw();
    if(u<1-.0331*x**4||Math.log(u)<.5*x*x+d*(1-v+Math.log(v))) return d*v;
  }
}
function beta([a,b],draw) {
  const x=gamma(a,draw);
  return x/(x+gamma(b,draw));
}

function simulatedScores({items,groups},seed,runs) {
  const draw=random(seed);
  const samples=[];
  for(let i=0;i<runs;i++) {
    const latent=new Map([...groups.values()].map(group=>[group,[beta(group.attempt,draw),beta(group.correct,draw)]]));
    // A shared sitting effect allows a broadly good or bad day without shifting the mean.
    const dayAttempt=draw(),dayAccuracy=draw(),dayShare=.12;
    let score=0;
    for(const item of items) {
      const [subAttempt,subCorrect]=latent.get(item.group);
      const pa=(1-item.wA)*subAttempt+(item.wA?item.wA*beta(item.localAttempt,draw):0);
      if(draw()>=(1-dayShare)*pa+dayShare*Number(dayAttempt<pa)) continue;
      const pc=(1-item.wC)*subCorrect+(item.wC?item.wC*beta(item.localCorrect,draw):0);
      score+=draw()<(1-dayShare)*pc+dayShare*Number(dayAccuracy<pc)?item.marks:item.type==='MCQ'?-item.marks/3:0;
    }
    samples.push(score);
  }
  return samples.sort((a,b)=>a-b);
}

export function projectScore(blueprint,observations,{seed=9241,runs=1600,onDraws}={}) {
  const model=scoreModel(blueprint,observations);
  const subjects=new Map();
  const items=model.items.map(({number,subject,skill,type,marks,pa,pc,expected})=>{
    const row=subjects.get(subject)??{subject,expected:0,max:0,headroom:0,attempts:0,correct:0,items:0,evidence:observations.filter(x=>x.subject===subject).length};
    row.expected+=expected;
    row.max+=marks;
    row.headroom+=marks-expected;
    row.attempts+=pa;
    row.correct+=pa*pc;
    row.items++;
    subjects.set(subject,row);
    return {number,subject,skill,type,marks,pa,pc,expected,
      probabilities:{correct:pa*pc,wrong:pa*(1-pc),blank:1-pa}};
  });
  const expected=sum(items.map(row=>row.expected));
  const samples=runs?simulatedScores(model,seed,runs):[];
  if(onDraws) onDraws(samples);
  return {expected,target:scoreTarget,gap:Math.max(0,scoreTarget-expected),
    interval:samples.length?[samples[Math.floor(.1*runs)],samples[Math.floor(.9*runs)]]:null,
    probabilityTarget:samples.length?samples.filter(score=>score>=scoreTarget-1e-9).length/runs:null,
    items,subjects:[...subjects.values()]};
}

function actualClass(row) {
  return !row.answered?'blank':row.earned===row.possible?'correct':'wrong';
}
export function evaluateForecast(forecast,receipt) {
  if(receipt.source!=='timed'||receipt.forecastRevision!==forecast.revisionId||!Number.isFinite(receipt.started)||receipt.started<forecast.frozenAt||
    receipt.rows.length!==forecast.items.length||receipt.rows.some((row,i)=>
      row.number!==forecast.items[i].number||row.possible!==forecast.items[i].marks)) return null;
  const items=receipt.rows.map((row,i)=>{
    const predicted=forecast.items[i];
    const outcome=actualClass(row);
    return {number:row.number,subject:predicted.subject,skill:predicted.skill,expected:predicted.expected,
      earned:row.earned,error:row.earned-predicted.expected,outcome,probability:predicted.probabilities[outcome],
      brier:sum(Object.entries(predicted.probabilities).map(([label,p])=>(p-Number(label===outcome))**2))};
  });
  const actual=receipt.scoreThirds/3;
  return {actual,expected:forecast.expected,error:actual-forecast.expected,
    inInterval:actual>=forecast.interval[0]&&actual<=forecast.interval[1],
    brier:sum(items.map(item=>item.brier))/items.length,
    subjects:forecast.subjects.map(subject=>{
      const rows=items.filter(row=>row.subject===subject.subject);
      const earned=sum(rows.map(row=>row.earned));
      return {subject:subject.subject,expected:subject.expected,earned,error:earned-subject.expected,
        expectedAttempts:subject.attempts,actualAttempts:rows.filter(row=>row.outcome!=='blank').length,
        expectedCorrect:subject.correct,actualCorrect:rows.filter(row=>row.outcome==='correct').length};
    }),items};
}

export function repairHeadroom(projection,subject,topic) {
  const rows=projection.items.filter(row=>row.subject===subject);
  const aligned=rows.filter(row=>topicSimilarity(row.skill,topic)>=.5);
  if(aligned.length) return {marks:sum(aligned.map(row=>row.marks-row.expected)),scope:'related items'};
  return {marks:rows.length?sum(rows.map(row=>row.marks-row.expected))/new Set(rows.map(row=>row.skill)).size:0,
    scope:'subject baseline per skill'};
}
