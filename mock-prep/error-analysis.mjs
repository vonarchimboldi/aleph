import {mockFeedbackRequest} from "./feedback.mjs?v=5";
import {hasMentorAccess} from "./mentor-receipts.mjs?v=2";
import {connectionHint} from "./study.mjs";
import {tutorLink,timedMocks} from "./model.mjs";
import {formats,patterns,causes,reviews,filterRows,breakdown,summarize,patternDetail} from "./error-summary.mjs";

const types=Object.keys(formats);
const marks=thirds=>Number((thirds/3).toFixed(2)).toString();
const rate=stats=>stats.accuracy===null?"—":Number((100*stats.accuracy).toFixed(1))+"%";
const paperName=id=>"Mock "+Number(id.split("-").at(-1));
const labels={
  paperId:paperName,subject:value=>value,type:value=>formats[value]+" ("+value+")",
  pattern:value=>patterns[value],cause:value=>causes[value]??"Cause unclear",review:value=>reviews[value]
};
const dimensions={paperId:"Mock",subject:"Subject",type:"Question type",pattern:"Answer pattern",cause:"Cause",review:"Review status"};
const node=(tag,value,cls)=>{
  const n=document.createElement(tag);
  if(value!==undefined)n.textContent=value;
  if(cls)n.className=cls;
  return n;
};
function button(title,action) {
  const b=node("button",title,"small-btn");
  b.type="button";
  b.onclick=action;
  return b;
}
function table(headers,rows,caption) {
  const t=node("table");
  t.setAttribute("aria-label",caption);
  const head=t.createTHead().insertRow();
  headers.forEach(title=>{
    const th=node("th",title);
    th.scope="col";head.append(th);
  });
  const body=t.createTBody();
  for(const cells of rows){
    const tr=body.insertRow();
    cells.forEach((value,index)=>{
      const cell=node(index?"td":"th");
      if(!index) cell.scope="row";
      cell.append(value);
      tr.append(cell);
    });
  }
  const frame=node("div",undefined,"ea-table");
  frame.append(t);
  return frame;
}

function scoreCard(type,rows) {
  const part=rows.filter(row=>row.type===type),stats=summarize(part);
  const card=node("div",undefined,"ea-card");
  card.append(node("div",formats[type]+" · "+type,"ea-label"));
  if(!stats.total){
    card.append(node("p","No questions of this type."));
    return card;
  }
  const score=node("div",undefined,"ea-row");
  score.append(node("strong",rate(stats)),node("span",stats.attempted?stats.correct+" of "+stats.attempted+" attempts correct":"No attempts"));
  const bar=node("div",undefined,"ea-strip");
  bar.setAttribute("aria-hidden","true");
  for(const k of ["correct","wrong","blank"]){
    const swatch=node("span",undefined,"ea-"+k);
    swatch.style.width=(100*stats[k]/stats.total)+"%";bar.append(swatch);
  }
  const counts=node("div",undefined,"ea-counts");
  for(const k of ["correct","wrong","blank"])counts.append(node("span",stats[k]+" "+k,"ea-"+k));
  const loss=node("div",undefined,"ea-row");
  loss.append(node("strong",marks(stats.lost)+" marks lost"),node("span",marks(stats.thirds)+" / "+stats.possible+" marks"));
  card.append(score,bar,counts,loss);
  const note=node("p",undefined,"ea-note");
  if(type==="MSQ"&&stats.wrong){
    const missing=part.filter(q=>q.pattern==="missing");
    note.textContent=missing.length+" of "+stats.wrong+" wrong answers included only correct options but left some out.";
  }else if(type==="NAT"&&stats.blank){
    const blankLoss=summarize(part.filter(q=>!q.answered)).lost;
    note.textContent="Blanks cost "+marks(blankLoss)+" marks. Incorrect numbers cost "+marks(stats.lost-blankLoss)+".";
  }else if(stats.penalty){
    note.textContent="Wrong options cost "+marks(stats.penalty)+" in negative marking alone.";
  }
  if(note.textContent)card.append(note);
  return card;
}

function question(row,mentor){
  const entry=node("details",undefined,"ea-question");
  const summary=node("summary");
  summary.append(node("strong",paperName(row.paperId)+" · Q"+row.number+" · "+row.type),
    node("span",row.subject+" · "+row.topic),node("span",patternDetail(row)+" · "+marks(3*row.possible-Math.round(row.earned*3))+" marks lost","ea-meta"));
  entry.append(summary);
  const original=node("p",row.prompt);
  original.className="ea-original";
  entry.append(original);
  if(row.options){
    const choices=node("ol");
    choices.type="A";
    for(const option of row.options)choices.append(node("li",option));
    entry.append(choices);
  }
  entry.append(node("p",(row.answered?"Submitted answer: "+row.response:"Left blank")+
    " · Score "+marks(Math.round(3*row.earned))+" / "+row.possible));
  const cause=node("p");
  cause.append(node("strong",labels.cause(row.cause)),document.createTextNode(" · "+reviews[row.review]));
  entry.append(cause);
  if(row.issue)entry.append(node("p",row.issue));
  if(!mentor){
    const open=node("a",row.cause==="pending"?"Diagnose Q"+row.number:"Review Q"+row.number+" with the tutor","small-btn");
    open.href=tutorLink(row.paperId,row.attemptId,row.number);
    entry.append(open);
  }
  return entry;
}

function reviewExplorer(allRows,mentor){
  const rows=allRows.filter(r=>r.earned<r.possible);
  const panel=node("section",undefined,"ea-explore");
  const fields=node("div",undefined,"ea-filters");
  const results=node("div");
  const title=node("h5","Review missed questions");
  const status=node("p","","ea-meta");
  status.setAttribute("role","status");
  title.tabIndex=-1;
  const controls={};
  function select(key,id,move=true){
    if(move&&key!=="pattern"&&key!=="cause"&&scope.value){
      scope.value="";
      compareFormat();
    }
    for(const [name,control] of Object.entries(controls))control.value=name===key?id:"";
    if(key==="pattern"||key==="cause")controls.type.value=scope.value;

    update();
    if(move){
      title.focus({preventScroll:true});
      title.scrollIntoView({block:"start"});
    }
  }
  for(const [key,label] of Object.entries(dimensions)){
    const field=node("label",label);
    const control=node("select");
    controls[key]=control;
    field.append(control);
    control.add(new Option("All",""));
    const values=[...new Set(rows.map(r=>r[key]))].sort();
    for(const value of values)control.add(new Option(labels[key](value),value));
    control.onchange=update;
    fields.append(field);
  }
  function update(){
    const filters=Object.fromEntries(Object.entries(controls).map(([k,c])=>[k,c.value]));
    const matches=filterRows(rows,filters);
    const s=summarize(matches);
    status.textContent=matches.length+" of "+rows.length+" missed questions · "+s.wrong+" wrong · "+s.blank+" blank · "+marks(s.lost)+" marks lost";
    results.replaceChildren(...matches.map(row=>question(row,mentor)));
    if(!matches.length)results.append(node("p","No missed questions match these filters."));
  }

  function distribution(label,field,scope) {
    const section=node("section");
    section.append(node("h5",label),node("small","Questions · Marks lost"));
    const groups=breakdown(scope,field);
    if(!groups.length)section.append(node('p','No misses for this type.'));
    for(const g of groups) {
      const item=button("",()=>select(field,g.id));
      item.className="ea-breakdown";
      const heading=node("span",labels[field](g.id));
      const count=node("span",g.total+" · "+marks(g.lost)+" lost");
      const track=node("span",undefined,"ea-track");
      const fill=node("span");
      fill.style.width=(g.total/scope.length*100)+"%";
      track.append(fill);
      item.append(heading,count,track);
      section.append(item);
    }
    return section;
  }
  const columns=node("div",undefined,"ea-columns");
  const compare=node("div",undefined,"ea-row");
  const scope=node("select");
  scope.setAttribute("aria-label","Compare patterns and causes by question type");
  scope.add(new Option("All question types",""));
  for(const type of types)scope.add(new Option(labels.type(type),type));
  const context=node("p","","ea-meta");
  function compareFormat(){
    const list=filterRows(rows,{type:scope.value});
    const reviewed=list.filter(r=>!["pending","unclear"].includes(r.cause));
    const confirmed=reviewed.filter(r=>r.review==="confirmed");
    context.textContent=list.length+" misses · "+reviewed.length+" with a proposed cause · "+confirmed.length+" confirmed by the learner";
    columns.replaceChildren(distribution("What happened?","pattern",list),
      distribution("What did the review find?","cause",list));
    select("type",scope.value,false);
  }
  scope.onchange=compareFormat;
  compare.append(node("h5","Error classification"),scope);
  const byWhere=node("details",undefined,"ea-where");
  byWhere.append(node("summary","Compare mocks and subjects"),
    node("p","Each format shows missed questions / total questions. A miss is a wrong answer or a blank. Select a row to review its misses.","ea-meta"));
  for(const [key,label] of [["paperId","Mock"],["subject","Subject"]]){
    const groups=breakdown(allRows,key);
    if(key==="paperId")groups.sort((a,b)=>a.id.localeCompare(b.id));
    const body=groups.map(g=>{
      const group=allRows.filter(q=>q[key]===g.id);
      const first=g.wrong+g.blank?button(labels[key](g.id),()=>select(key,g.id)):labels[key](g.id);
      return [first,...types.map(type=>{
        const stats=summarize(group.filter(r=>r.type===type));
        return stats.total?(stats.wrong+stats.blank)+" / "+stats.total:"—";
      }),marks(g.lost)];
    });
    byWhere.append(table([label,...types,"Marks lost"],body,"Missed questions by "+label.toLowerCase()+" and format"));
  }
  panel.append(compare,context,node("p","A missed option or a number outside the accepted range tells us what happened. Causes come from the diagnostic tutor or saved working. Open a question to see whether the learner agreed.","ea-meta"),
    columns,byWhere,title,fields,button("Clear filters",()=>select("","")),status,results);
  compareFormat();
  return panel;
}

function draw(panel,papers,expected,mentor,expanded) {
  const rows=papers.flatMap(p=>p.rows.map(q=>({...q,paperId:p.paperId,attemptId:p.attemptId})));
  const excluded=papers.flatMap(p=>p.omitted.map(n=>paperName(p.paperId)+" Q"+n));
  const stats=summarize(rows),misses=stats.wrong+stats.blank;
  const summary=node("div",undefined,"ea-row");
  summary.append(node("strong",stats.correct+" correct · "+stats.wrong+" wrong · "+stats.blank+" blank"),
    node("strong",marks(stats.thirds)+" / "+stats.possible+" marks"));
  const cards=node("div",undefined,"ea-cards");
  cards.append(...types.map(t=>scoreCard(t,rows)));
  const base="First synced sitting for "+papers.length+" of "+expected+" mocks · "+stats.total+" questions";
  panel.append(node("p",base+(excluded.length?" · Excluded "+excluded.join(", ")+" because of a defective question on that form.":"."),"ea-meta"),summary,cards);
  panel.append(node("p","Accuracy uses attempted questions. Marks lost = available marks − score, including blanks and penalties.","ea-meta"));
  if(!misses)return;
  const toggle=button("",()=>expand(!expanded));
  const area=node("div");
  area.id="ea-results";
  toggle.setAttribute("aria-controls",area.id);
  function expand(open) {
    expanded=open;
    toggle.textContent=open?"Hide error breakdown":"Explore "+misses+" missed questions";
    toggle.setAttribute("aria-expanded",String(open));
    if(open&&!area.childElementCount)area.append(reviewExplorer(rows,mentor));
    area.hidden=!open;
  }
  panel.append(toggle,area);
  expand(expanded);
}

export function errorAnalysis(entries,mentor,show) {
  const panel=node("section",undefined,"panel mock-errors");
  const header=node("div",undefined,"ea-row");
  const heading=node("h4","Errors by question type");
  heading.id="mock-errors";
  heading.tabIndex=-1;
  const refresh=button("Refresh",load);
  header.append(heading,refresh);
  const result=node("div");
  const status=node("p","","ea-meta");
  status.setAttribute("role","status");
  panel.append(header,status,result);
  const ids=entries.map(e=>e.id).filter(id=>Object.hasOwn(timedMocks,id));
  async function load(){
    if(refresh.disabled)return;
    const open=show||Boolean(result.querySelector('[aria-expanded=true]'));
    refresh.disabled=true;
    status.textContent="Checking synced answers…";
    result.replaceChildren();
    try{
      const responses=await Promise.allSettled(ids.map(id=>mockFeedbackRequest(id,undefined,mentor)("error-analysis")));
      const papers=responses.flatMap(r=>r.status==="fulfilled"&&r.value.paper?[r.value.paper]:[]);
      const failures=responses.filter(r=>r.status==="rejected").map(r=>r.reason);
      const message=connectionHint(failures);
      status.textContent=message;
      if(failures.length&&papers.length)status.textContent="Partial results. "+message;
      if(!papers.length){
        if(!failures.length)status.textContent="Complete and sync a mock to compare single, multiple and short answers.";
        if(mentor&&failures.some(e=>[401,403].includes(e.status)))accessLink();
        return;
      }
      draw(result,papers,ids.length,mentor,open);
      show=false;
    }catch{status.textContent="Error analysis could not load. Refresh to try again.";}
    finally{refresh.disabled=false;}
  }
  function accessLink(){
    const start=node("a","Go to mentor access");
    start.href="#mock-tests/access";
    status.append(" ",start);
  }
  if(!mentor||hasMentorAccess())void load();
  else {
    status.textContent="Load your mentor access file to see the question-type breakdown.";
    accessLink();
  }
  return {panel,refresh:load};
}
