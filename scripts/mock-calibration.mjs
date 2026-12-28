// Build an offline reviewer copy, a matched past-paper worksheet, or a private
// timing comparison. This tool never starts a sitting or registers a forecast.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {candidate} from './mock-review.mjs';
import {blindPacket} from '../gate-da-eval/evaluators/blind.mjs';
import {loadReference} from '../gate-da-eval/evaluators/reference.mjs';
import {gradeQuestion} from '../mock-prep/mock-01/scoring.mjs';

const approvedReferences=()=>loadReference().filter(row=>row.officialKey.kind!=='marks-to-all');
const words=s=>new Set(s.toLowerCase().match(/[a-z0-9]{4,}/g)??[]);

// Match on exam conditions before using concept words to break a tie. Keep the
// comparison pool free of draft difficulty ratings, solution routes and keys.
export function anchors(c, references=approvedReferences()) {
  const used=new Set();
  const result=[];
  for(const q of c.form.questions.slice(10)){
    const terms=words(c.tags[q.number-1].skill);
    const matches=references.filter(r=>r.subject===q.subject&&r.marks===q.marks&&
      r.officialKey.kind!=='marks-to-all'&&!used.has(r.id));
    const score=r=>Number(q.format===r.format)*100+
      2*Number(c.tags[q.number-1].archetype===r.archetype)+
      [...words([r.concept,...r.prerequisites].join(' '))].filter(t=>terms.has(t)).length;
    matches.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id));
    const peer=matches[0];
    if(peer)used.add(peer.id);
    result.push({number:q.number,subject:q.subject,marks:q.marks,format:q.format,
      reference:peer?.id??null,referenceFormat:peer?.format??null,skill:c.tags[q.number-1].skill,page:peer?.provenance.paper??null,
      concept:peer?.concept??null});
  }
  return result;
}

export async function reviewer(c) {
  const template=await readFile(new URL('../gate-da-eval/first-pass.html',import.meta.url),'utf8');
  const packet=blindPacket(c.form.questions);
  const questions=JSON.stringify(packet.questions).replaceAll('<','\\u003c');
  return template.replaceAll('__NN__',c.id.split('-').at(-1))
    .replace('__REVISION__',c.revisionId).replace('__VISIBLE_QUESTIONS__',()=>questions);
}

function summarize(items) {
  const attempted=items.filter(row=>row.answered);
  const seconds=items.map(row=>row.seconds).sort((a,b)=>a-b);
  const n=items.length;
  const median=n?(seconds[Math.floor((n-1)/2)]+seconds[Math.floor(n/2)])/2:null;
  return {count:n,skips:n-attempted.length,correct:attempted.filter(row=>row.correct).length,
    accuracy:attempted.length?attempted.filter(row=>row.correct).length/attempted.length:null,
    totalSeconds:seconds.reduce((a,b)=>a+b,0),medianSeconds:median};
}

function validateAnswer(format,response,number){
  if(response!==null)assert(format==='NAT'?typeof response==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(response):
      Array.isArray(response)&&response.length>0&&response.every(a=>/^[ABCD]$/.test(a))&&
      new Set(response).size===response.length&&(format==='MSQ'||response.length===1),'Invalid response Q'+number);
}

export function compareTrial(c,trial,controls=[],references=approvedReferences()){
  assert.equal(trial.paper,c.id,'Wrong paper');
  assert.equal(trial.revisionId,c.revisionId,'A changed form requires a new first pass');
  assert(trial.firstExposure===true&&trial.reviewer?.trim()&&trial.preparation?.trim(),'Check preparation and prior exposure');
  const elapsed=trial.ended-trial.started;
  assert(Number.isSafeInteger(trial.started)&&Number.isSafeInteger(trial.ended)&&elapsed>0&&elapsed<=180*60000);
  assert(Array.isArray(trial.items)&&trial.items.length>0&&trial.items.length<=65);
  assert(Array.isArray(trial.pauses));
  let last=trial.started;
  for(const pause of trial.pauses){
    assert(Number.isSafeInteger(pause.start)&&Number.isSafeInteger(pause.stop)&&
      pause.start>=last&&pause.stop>=pause.start&&pause.stop<=trial.ended,'Invalid interruption');
    last=pause.stop;
  }
  const interruptionMs=trial.pauses.reduce((sum,p)=>sum+p.stop-p.start,0);
  assert(trial.items.length===65||elapsed===180*60000,'Incomplete first pass');
  const durations=trial.items.reduce((sum,item)=>sum+Math.round(item.seconds*1000),0);
  assert(Math.abs(durations+interruptionMs-elapsed)<=1,'Timing record does not reconcile');
  const rows=trial.items.map((item,i)=>{
    const {response,seconds,number}=item;
    const q=c.paper[i];
    assert(number===i+1&&Number.isFinite(seconds)&&seconds>=0,'Invalid question sequence or time');
    validateAnswer(q.type,response,number);
    return {number,seconds,answered:response!==null,correct:gradeQuestion(q,c.key[i].answer,response??undefined).correct};
  });
  const report={revisionId:c.revisionId,firstPassMinutes:elapsed/60000,
    unseen:c.paper.slice(rows.length).map(q=>q.number),skips:rows.filter(r=>!r.answered).map(r=>r.number),
    slowest:[...rows].sort((a,b)=>b.seconds-a.seconds).slice(0,5).map(({number,seconds})=>({number,seconds})),
    interruptions:trial.pauses.length,interruptionMs,firstPass:summarize(rows)};
  const mapping=anchors(c,references);
  const history=new Map(references.map(r=>[r.id,r]));
  const pairs=[],seen=new Set();
  for(const control of controls){
    const {number,reference,seconds,response}=control;
    const anchor=mapping.find(a=>a.number===number);
    assert(anchor&&anchor.reference===reference&&reference&&!seen.has(number),'Unmatched or repeated control');
    seen.add(number);
    if(control.seenBefore===true)continue;
    assert(control.seenBefore===false&&Number.isFinite(seconds)&&seconds>=0&&response!==undefined,
      'Document exposure, time and response for each historical item');
    if(!rows[number-1]||anchor.format!==anchor.referenceFormat)continue;
    const q=history.get(reference),k=q.officialKey;
    const answer=k.kind==='choices'?k.letters:[Number(k.from),Number(k.to)];
    validateAnswer(q.format,response,number);
    const correct=gradeQuestion({type:q.format,marks:q.marks},answer,response??undefined).correct;
    pairs.push({number,reference,marks:q.marks,mock:rows[number-1],
      official:{seconds,correct,answered:response!==null}});
  }
  const summaries={};
  for(const marks of [1,2]){
    const same=pairs.filter(p=>p.marks===marks);
    summaries[marks]={mock:summarize(same.map(p=>p.mock)),official:summarize(same.map(p=>p.official))};
  }
  return {...report,matched:summaries,pairs};
}

if(import.meta.url===pathToFileURL(process.argv[1]??'').href) {
  const [id,command,record,comparison]=process.argv.slice(2);
  const c=await candidate(id);
  const read=async file=>JSON.parse(await readFile(file,'utf8'));
  if(command==='--reviewer') process.stdout.write(await reviewer(c));
  else if(command==='--anchors') console.log(JSON.stringify({revisionId:c.revisionId,pairs:anchors(c)},null,2));
  else if(command==='--compare'&&record){
    const trial=await read(record);
    const controls=comparison?await read(comparison):null;
    if(controls)assert(Array.isArray(controls.items)&&controls.revisionId===c.revisionId&&controls.reviewer===trial.reviewer,
      'Controls must come from the same reviewer and form');
    console.log(JSON.stringify(compareTrial(c,trial,controls?.items),null,2));
  }else throw Error('Use gate-da-mock-NN --reviewer | --anchors | --compare record.json [controls.json]');
}
