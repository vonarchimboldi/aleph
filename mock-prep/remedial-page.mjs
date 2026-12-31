import {mockFeedbackRequest} from "./feedback.mjs?v=4";
import {targetedRepairLink,timedMocks,tutorLink} from "./model.mjs";
import {checkResults} from "./repair-plan.mjs";
import {connectionHint,loadMockStudy,mentorView,studyLink} from "./study.mjs";

const $=id=>document.getElementById(id);
const papers={
  "gate-da-mock-01":()=>import("./mock-01/paper.mjs"),
  "gate-da-mock-02":()=>import("./mock-02/paper.mjs"),
  "gate-da-mock-03":()=>import("./mock-03/paper.mjs"),
  "gate-da-mock-04":()=>import("./mock-04/paper.mjs"),
  "gate-da-mock-05":()=>import("./mock-05/paper.mjs"),
  "gate-da-mock-06":()=>import("./mock-06/paper.mjs"),
  "gate-da-mock-07":()=>import("./mock-07/paper.mjs")
};
const keys={
  "gate-da-mock-01":()=>import("./mock-01/key.mjs"),
  "gate-da-mock-02":()=>import("./mock-02/key.mjs"),
  "gate-da-mock-03":()=>import("./mock-03/key.mjs"),
  "gate-da-mock-04":()=>import("./mock-04/key.mjs"),
  "gate-da-mock-05":()=>import("./mock-05/key.mjs"),
  "gate-da-mock-06":()=>import("./mock-06/key.mjs"),
  "gate-da-mock-07":()=>import("./mock-07/key.mjs")
};
const causeLabel={concept:"Conceptual mistake",calculation:"Calculation or transcription slip",attempt:"Attempt or timing decision"};
const score=value=>Number(value.toFixed(2));
const date=value=>new Date(value).toLocaleDateString();
let attempts=[],renderVersion=0;

function node(tag,text,attributes={}) {
  const element=document.createElement(tag);
  if(text) element.textContent=text;
  for(const [name,value] of Object.entries(attributes)) element.setAttribute(name,value);
  return element;
}
function link(text,href,attributes={}) {
  return node("a",text,{href,...attributes});
}
function uploadLink(attempt) {
  const query=new URLSearchParams({paper:attempt.paperId,mock:attempt.attemptId,sheet:"1"});
  return "/mock-prep/index.html?"+query;
}
function checkForm(task,attempt) {
  const prior=attempt.checks[task.id];
  if(mentorView||prior?.source==="tutor") return node("p",prior?[checkResults[prior.result],prior.note].filter(Boolean).join(" · "):"No result recorded.",{class:"muted"});
  const form=node("form","",{class:"repair-form"});
  const result=node("select","",{required:"","aria-label":"Result for "+task.topic});
  result.append(new Option("Choose your result",""),...Object.entries(checkResults).map(([key,label])=>new Option(label,key)));
  result.value=prior?.result??"";
  const note=node("input","",{maxlength:600,"aria-label":"Optional reflection for "+task.topic,
    placeholder:"What changed in your approach?"});
  note.value=prior?.note??"";
  const save=node("button","Save check",{type:"submit"});
  const status=node("p",prior?"Saved · "+date(prior.updatedAt):"",{role:"status",class:"muted"});
  form.append(result,note,save,status);
  form.onsubmit=async event=>{
    event.preventDefault();
    save.disabled=true;
    status.textContent="Saving…";
    try {
      const request=mockFeedbackRequest(attempt.paperId,attempt.attemptId);
      const {check}=await request("save-check",{task:task.id,result:result.value,note:note.value});
      attempt.checks[task.id]=check;
      status.textContent="Saved · "+checkResults[check.result];
    } catch(error) {status.textContent=error.message;}
    finally {save.disabled=false;}
  };
  return form;
}
function retestCard(task,attempt,paper) {
  const question=paper[task.number-1];
  const container=node("details","",{class:"repair-card",id:task.id});
  container.append(node("summary",`Q${task.number} · ${task.topic}`),
    node("p",question.prompt,{class:"worked-prompt"}));
  if(question.options?.length) {
    const options=node("ol","",{type:"A"});
    options.append(...question.options.map(option=>node("li",option,{class:"worked-prompt"})));
    container.append(options);
  }
  const show=node("button","Check original solution",{type:"button",class:"quiet"});
  const answer=node("p","",{role:"status",class:"worked-prompt"});
  show.onclick=async()=>{
    show.disabled=true;
    try {
      const {key}=await keys[attempt.paperId]();
      const item=key[task.number-1];
      const value=question.type==="NAT"
        ? (item.answer[0]===item.answer[1]?item.answer[0]:item.answer.join(" to "))
        : item.answer.join(", ");
      answer.textContent="Answer · "+value+"\n"+item.why;
      show.hidden=true;
    } catch {answer.textContent="Could not load the solution. Try again.";}
    finally {show.disabled=false;}
  };
  container.append(show,answer,checkForm(task,attempt));
  return container;
}
function priorityCard(task,attempt) {
  const card=node("article","",{class:"repair-card",id:task.id});
  card.append(node("h3",task.topic),
    node("p",`${task.subject} · ${task.questions.map(number=>"Q"+number).join(", ")} · ${score(task.lost)} marks lost`,{class:"muted"}),
    node("p",causeLabel[task.cause]??"Cause needs evidence"));
  if(task.headroom?.marks>0) card.append(node("p",Number(task.headroom.marks.toFixed(1))+
    " marks of headroom on the planning blueprint · "+task.headroom.scope,{class:"muted"}));
  if(task.firstIssue) card.append(node("p",task.firstIssue));
  card.append(node("p",task.repair),node("p",task.successCheck));
  if(task.diagnosticQuestion&&!mentorView) {
    card.append(link("Open guided explanation and variations",
      tutorLink(attempt.paperId,attempt.attemptId)+"#concept-"+task.diagnosticQuestion));
  }
  if(task.practice) {
    const {year,questions,related}=task.practice;
    const path="/gate-da-papers/gate-da-"+year;
    const sources=node("div","",{class:"tools"});
    sources.append(link(`${related?"Related subject practice":"Practice this skill"} · GATE DA ${year} ${questions.map(n=>"Q"+n).join(", ")}`,
      path+"-question-paper.pdf",{target:"_blank",rel:"noopener"}),
      link("Official answer key",path+"-answer-key.pdf",{target:"_blank",rel:"noopener"}));
    card.append(sources,node("p","Solve the first linked question you haven’t seen, then check the official key.",{class:"muted"}));
  }
  card.append(checkForm(task,attempt));
  return card;
}
async function render(attempt) {
  const epoch=++renderVersion;
  const root=$("repair-content");
  root.replaceChildren();
  if(!attempt) return;
  const {plan}=attempt;
  const overview=node("section");
  overview.append(node("h2",attempt.title),
    node("p",`${score(attempt.scoreThirds/3)} / ${attempt.maxMarks} marks · ${date(attempt.submittedAt)}`));
  if(attempt.source==="answer-sheet") overview.append(node("p","Score from confirmed answer sheet.",{class:"muted"}));
  overview.append(node("p",plan.feedbackAt
    ? "This plan uses your mock answers and the saved feedback on your working."
    : "This plan uses marks lost on the mock. Your working and reflection can sharpen the diagnosis."));
  if(timedMocks[attempt.paperId]?.targetedRepair) {
    overview.append(link("Open priority repairs and variations",targetedRepairLink(attempt.paperId,attempt.attemptId,{mentor:mentorView}),{class:"button"}));
  }
  const diagnostic=attempt.tutorProgress;
  if(diagnostic?.total) overview.append(node("p",diagnostic.diagnosed+" of "+diagnostic.total+" missed questions reviewed by the diagnostic tutor."));
  if(attempt.tutorLearning?.retests) {
    const evidence=attempt.tutorLearning;
    overview.append(node("p",evidence.independentRetests+" of "+evidence.retests+" original retests correct without notes."));
  }
  if(!mentorView) {
    const href=tutorLink(attempt.paperId,attempt.attemptId);
    overview.append(link("Open diagnostic sessions and concept practice",href),
      node("p",""),link("Attach or open answer sheet",uploadLink(attempt)));
    if(diagnostic && diagnostic.diagnosed<diagnostic.total) {
      overview.append(node("p","The priority sets open as you finish their original diagnostics. The full concept plan and original retest open after all three diagnostic sessions."));
      root.append(overview);
      return;
    }
  }
  if(!attempt.rows.length) overview.append(node("p","This receipt has a total score. Question-level answers were not included in the sync."));
  root.append(overview);
  if(!attempt.rows.length) return;
  const day2=node("section"), day3=node("section");
  day2.append(node("h2","Day 2 · Repair"),node("p",plan.scoreTarget?
    "Work on these priorities in your two-hour repair block. The ranking uses diagnosed issues and room to improve toward "+plan.scoreTarget+"/100.":
    "Work on these priorities in your two-hour repair block."));
  day3.append(node("h2","Day 3 · Repair and retest"));
  for(const task of plan.priorities) (task.day===2?day2:day3).append(priorityCard(task,attempt));
  if(!plan.priorities.length) day2.append(node("p","No repair priority was identified for this attempt."));
  for(const rule of plan.rules) day3.append(node("p","For the next mock · "+rule));
  day3.append(node("h3","Redo your missed questions"),node("p","Work without notes. Open the solution after you finish and record how it went."));
  root.append(day2,day3);
  if(!plan.retest.length) day3.append(node("p","There were no incorrect attempted answers to redo."));
  else {
    const loading=node("p","Loading the original questions…",{role:"status"});
    day3.append(loading);
    try {
      const {paper}=await papers[attempt.paperId]();
      if(epoch!==renderVersion) return;
      loading.replaceWith(...plan.retest.map(task=>retestCard(task,attempt,paper)));
    } catch {loading.textContent="Could not load the original questions. Refresh to try again.";}
  }
  if(location.hash) {
    const task=document.getElementById(location.hash.slice(1));
    if(task?.tagName==="DETAILS") task.open=true;
    task?.scrollIntoView();
  }
}

$("preparedness-link").href=studyLink("preparedness.html");
$("attempt").onchange=()=>{
  const selected=$("attempt").value;
  history.replaceState(null,"",studyLink("remedial.html",selected));
  void render(attempts.find(attempt=>attempt.attemptId===selected));
};
try {
  const data=await loadMockStudy();
  attempts=data.attempts;
  $("repair-status").textContent=connectionHint(data.errors) ||
    (attempts.length?"":"No completed mock has synced yet.");
  if(attempts.length) {
    $("repair-picker").hidden=false;
    $("attempt").replaceChildren(...attempts.map(attempt=>new Option(`${attempt.title} · ${date(attempt.submittedAt)}`,attempt.attemptId)));
    const selected=new URLSearchParams(location.search).get("mock");
    const attempt=attempts.find(attempt=>attempt.attemptId===selected)??attempts[0];
    $("attempt").value=attempt.attemptId;
    await render(attempt);
  }
} catch {
  $("repair-status").textContent="Aleph could not load remedial practice. Refresh to try again.";
}
