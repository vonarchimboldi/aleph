import {readBackup, storageKey, kinds, targetedRepairLink} from "./model.mjs";
import {mergeMockEvidence,preparedness} from "./preparedness-model.mjs";
import {checkResults} from "./repair-plan.mjs";
import {connectionHint,loadMockStudy,mentorView,studyLink} from "./study.mjs";

const $=id=>document.getElementById(id);
const marks=n=>Number(n.toFixed(3)).toString();
const percent=rate=>rate===null?"—":Number((rate*100).toFixed(1))+"%";
const displayScore=score=>marks(score.earned)+" / "+marks(score.possible);
const count=(n,word)=>n+" "+word+(n===1?"":"s");
let shared={attempts:[],errors:[]};

function element(tag,text,attributes={}) {
  const e=document.createElement(tag);
  if(text) e.textContent=text;
  for(const [key,value] of Object.entries(attributes)) e.setAttribute(key,value);
  return e;
}
function mockLink(label,id,number) {
  if(shared.attempts.some(attempt=>attempt.attemptId===id)) {
    return element("a",label,{href:studyLink("remedial.html",id)});
  }
  const url=new URL("./index.html",location.href);
  url.searchParams.set("mock",id);
  if(number!==undefined) url.searchParams.set("question",number);
  return element("a",label,{href:url.href});
}
function list(items,className="evidence-list") {
  const ul=element("ul","",{class:className});
  for(const item of items){
    const li=element("li");
    li.append(item);
    ul.append(li);
  }
  return ul;
}
function line(...items) {
  const text=element("span");
  text.append(...items);
  return text;
}
function disclosure(title,content) {
  const details=element("details");
  details.append(element("summary",title),content);
  return details;
}
function questionLink(row) {
  return mockLink(row.mockTitle+" · Q"+row.number,row.mockId,row.number);
}
function repairEvidence(repairs) {
  const current=repairs.filter(item=>!item.earlier);
  const practices=current.filter(item=>item.kind==="practice");
  const retests=current.filter(item=>item.kind==="retest");
  const stat=(items,label)=>items.length
    ? `${items.filter(item=>item.check?.result==="correct").length}/${items.length} ${label} cleared`
    : "";
  const evidence=element("div","",{class:"subject-repairs"});
  evidence.append(element("h3","Repair progress"));
  if(current.length) evidence.append(element("p",[stat(practices,"practice checks"),stat(retests,"mock redos")].filter(Boolean).join(" · ")));
  const title=!current.length?"Earlier checks recorded":
    current.some(item=>item.check?.result==="retry")?"Practice again":
    practices.some(item=>!item.check)?"Repair due":
    retests.some(item=>!item.check)?"Retest due":"Check on a later mock";
  evidence.append(element("p",title,{class:"level neutral"}));
  const items=repairs.map(item=>{
    const name=`${item.mockTitle} · ${item.kind==="retest"?"Redo Q"+item.number:item.topic}`;
    const target=item.earlier?element("span",name+" · Earlier plan"):element("a",name,
      {href:studyLink("remedial.html",item.mockId)+"#"+item.id});
    return line(target," · "+(item.check?checkResults[item.check.result]:"Awaiting check"));
  });
  evidence.append(disclosure("View repairs and retests",list(items)));
  return evidence;
}
function subjectCard(subject) {
  const {overall,baseline,uncovered,unknown,level}=subject;
  const card=element("section","",{"aria-label":subject.subject});
  const head=element("div","",{class:"subject-head"});
  head.append(element("h2",subject.subject),element("span",level.label,{class:"level "+level.tone}));
  card.append(head);
  if(!overall.count) {
    card.append(element("p","No questions in the selected mocks.",{class:"muted"}));
    return card;
  }
  if(baseline.count){
    const score=element("div",percent(baseline.rate)+" · "+displayScore(baseline)+" marks in this rating",{class:"signal"});
    const meter=element("meter","",{min:"0",max:"1",value:Math.max(0,baseline.rate),
      "aria-label":"Net marks included in this rating"});
    score.append(meter);
    card.append(score,
      element("p",count(baseline.count,"question")+" across "+count(baseline.askedIn,"mock")+
        " · "+count(baseline.topics,"named topic")+(subject.limited?" · Limited sample":"")));
    card.append(element("p",baseline.fullMarks+" earned full marks · "+baseline.skips+" skipped"+
      (baseline.sureLosses?" · "+baseline.sureLosses+" confident answers lost marks":"")+".",{class:"muted"}));
  }
  const coverage=[
    "Paper marks "+displayScore(overall),
    uncovered.count?count(uncovered.count,"question")+" not yet covered ("+marks(uncovered.lost)+" marks lost)":"",
    unknown.count?"Coverage unknown on "+count(unknown.count,"question"):""
  ].filter(Boolean);
  card.append(element("p",coverage.join(" · ")));
  if(subject.repairs.length) card.append(repairEvidence(subject.repairs));
  if(subject.curated.length) card.append(disclosure("Graded priority practice",list(subject.curated.map(set=>
    line(element("a",set.title,{href:targetedRepairLink(set.paperId,set.mockId,{mentor:mentorView,set:set.id})}),
      " · "+set.attempted+"/"+set.total+" attempted · "+set.independent+" correct without recorded help")))));
  if(subject.repeated.length){
    card.append(element("p","Repeat losses: "+subject.repeated.map(item=>item.topic).join(", ")+"."));
  }
  const papers=subject.perMock.map(paper=>line(mockLink(paper.title,paper.id)," · "+paper.date+
    " · "+displayScore(paper.overall)+" paper marks · "+
    (paper.covered.count?displayScore(paper.covered)+" covered marks":"no covered questions")));
  card.append(disclosure("Scores by mock",list(papers)));
  const questions=subject.questions.map(row=>line(questionLink(row)," · "+row.topic+" · "+
    marks(row.earned)+" / "+marks(row.possible)+
    (row.coverage==="not-yet-covered"?" · Not yet covered":row.coverage==="unknown"?" · Coverage unknown":"")+
    (row.action==="skipped"?" · Skipped":"")+
    (row.lost>0&&kinds[row.kind]?" · "+kinds[row.kind]:"")));
  card.append(disclosure("Question evidence ("+subject.questions.length+")",list(questions)));
  return card;
}
function render(){
  $("dashboard-status").textContent=connectionHint(shared.errors);
  $("dashboard-status").className="";
  let mocks=[];
  try {
    const raw=mentorView?null:localStorage.getItem(storageKey);
    if(raw) mocks=readBackup(JSON.parse(raw));
  } catch(error) {
    $("dashboard-status").textContent="Could not read the logs in this browser. You can restore a backup from the mock log.";
    $("dashboard-status").className="error";
  }
  const data=preparedness(mergeMockEvidence(mocks,shared.attempts),$("window").value);
  const scope=$("scope");
  scope.replaceChildren(element("p",data.selected.length
    ? count(data.selected.length,"mock")+" shown out of "+data.completed.length+" scored."
    : "No scored mocks are available yet."));
  if(data.selected.length){
    scope.append(disclosure("View included mocks",list(data.selected.map(mock=>
      line(mockLink(mock.title,mock.id)," · "+mock.date,
        mock.syncedRows?` · ${marks(mock.score)} / ${mock.maxMarks} · ${mock.source==="answer-sheet"?"Confirmed sheet":"Timed mock"}`+
          (mock.syncedRows.length?"":" · Subject marks unavailable"):"")),"scope-list")));
  }
  if(data.awaiting.length || data.drafts.length){
    scope.append(element("p",[data.drafts.length?count(data.drafts.length,"draft"):"",
      data.awaiting.length?count(data.awaiting.length,"mock")+" awaiting marks":""].filter(Boolean).join(" · ")));
    scope.append(list([...data.awaiting,...data.drafts].map(mock=>line(mockLink(mock.title,mock.id),
      mock.snapshot?" · "+Object.keys(mock.marked).length+"/"+mock.rows.length+" marked":" · pre-solution draft")),"scope-list"));
  }
  if(data.offSyllabus.length){
    scope.append(disclosure("Other or unknown subject ("+data.offSyllabus.length+")",
      list(data.offSyllabus.map(row=>line(questionLink(row)," · "+row.subject+" · "+row.topic)))));
  }
  $("repeats").hidden=!data.repeated.length;
  $("repeat-list").replaceChildren(...data.repeated.map(group=>disclosure(
    group.subject+" · "+group.topic+" · "+marks(group.lost)+" marks lost in "+count(group.askedIn,"mock"),
    list(group.questions.map(row=>line(questionLink(row)," · "+marks(row.lost)+" marks lost"+
      (kinds[row.kind]?" · "+kinds[row.kind]:""))))
  )));
  $("subjects").replaceChildren(...data.result.map(subjectCard));
}
$("remedial-link").href=studyLink("remedial.html");
$("forecast-link").href=studyLink("forecast.html");
let load;
async function refresh(){
  if(load) return;
  load=loadMockStudy();
  try {shared=await load;render();}
  finally {load=null;}
}
$("window").addEventListener("change",render);
window.addEventListener("storage",event=>{if(event.key===storageKey||event.key===null) render();});
window.addEventListener("pageshow",event=>{if(event.persisted) void refresh();});
void refresh();
