import {mockFeedbackRequest} from "./feedback.mjs?v=5";
import {timedMocks,tutorLink} from "./model.mjs";
import {connectionHint,mentorView,studyLink} from "./study.mjs";

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const paperId=params.get("paper")||"gate-da-mock-03";
let request,attemptId;
const format={
  MCQ:"Choose one option. A wrong choice loses one third of the available marks.",
  MSQ:"Decide whether each option is true. Full marks require the exact set.",
  NAT:"Enter a number. A wrong answer earns zero."
};
function node(tag,text,attrs={}) {
  const element=document.createElement(tag);
  if(text!==undefined) element.textContent=text;
  for(const [key,value] of Object.entries(attrs)) element.setAttribute(key,value);
  return element;
}
function link(label,href) {return node("a",label,{href});}
function details(label,text) {
  const card=node("details");
  card.append(node("summary",label),node("p",text,{class:"worked-prompt"}));
  return card;
}
function answerLabel(question,value) {
  return question.type==="NAT"?String(value[0]):value.join(", ");
}

function questionCard(set,initial,onSaved) {
  const card=node("article","",{class:"repair-card"});
  function render(q) {
    const number=set.questions.findIndex(item=>item.id===q.id)+1;
    card.replaceChildren(node("h4","Variation "+number+" · "+q.skill),
      node("p",q.type+" · "+q.marks+(q.marks===1?" mark":" marks")+" · "+format[q.type],{class:"muted"}),
      node("p",q.prompt,{class:"worked-prompt"}));
    const form=node("form","",{class:"tutor-answer"});
    if(q.options) {
      const group=node("fieldset");
      group.append(node("legend",q.type==="MCQ"?"Select one answer":"Check each option before selecting"));
      q.options.forEach((option,i)=>{
        const letter="ABCD"[i];
        const label=node("label","",{class:"repair-choice"});
        const box=node("input","",{type:q.type==="MCQ"?"radio":"checkbox",name:"response",value:letter});
        if(q.type==="MCQ"&&i===0) box.required=true;
        if(q.submission) box.checked=q.submission.response.includes(letter);
        box.disabled=Boolean(q.submission||mentorView);
        label.append(box,node("span",letter+". "+option));
        group.append(label);
      });
      form.append(group);
    } else if(!q.submission&&!mentorView) {
      const label=node("label","Your numerical answer");
      label.append(node("input","",{name:"numeric",required:"",maxlength:"34",inputmode:"decimal"}));
      form.append(label);
    }
    if(q.submission) {
      card.append(form);
      const result=q.submission;
      const chosen=Array.isArray(result.response)?result.response.join(", "):result.response;
      card.append(node("p",(result.correct?"Correct":"Needs another pass")+" · "+result.earned+" / "+q.marks+
        (result.assisted?" · With help":" · Without recorded help"),{role:"status"}),
        node("p","Your answer "+chosen+". Correct answer "+answerLabel(q,q.answer)+"."),
        details("Your saved approach",result.work),details("Read the worked explanation",q.why));
      return;
    }
    if(mentorView) {
      card.append(form);
      if(q.mentorGuide) card.append(details("Mentor answer and explanation",
        "Answer "+answerLabel(q,q.mentorGuide.answer)+".\n"+q.mentorGuide.why));
      return;
    }

    const label=node("label","What is your first step, and why?");
    const work=node("textarea","",{required:"",rows:"3",maxlength:"1600"});
    label.append(work);
    const note=node("label","",{class:"repair-choice"});
    const helped=node("input","",{type:"checkbox"});
    note.append(helped,node("span","I used notes, help, or the worked example for this variation."));
    const status=node("p","",{role:"status"});
    const hint=node("div","",{class:"log-prompt"});
    hint.hidden=!q.usedHint;
    const tools=node("div","",{class:"tools"});
    const hintButton=node("button","Get one hint",{type:"button",class:"quiet"});
    hintButton.hidden=Boolean(q.usedHint);
    if(q.usedHint) hint.textContent=q.hint;
    tools.append(node("button","Check my answer",{type:"submit"}),hintButton);
    form.append(label,note,tools,hint,status);
    card.append(form);
    hintButton.onclick=async()=>{
      hintButton.disabled=true;
      try {
        const {item}=await request("curated-hint",{set:set.id,question:q.id});
        if(item.submission) {render(item);onSaved(item);return;}
        hint.textContent=item.hint;
        hint.hidden=false;
        hintButton.hidden=true;
      } catch(error) {status.textContent=error.message;hintButton.disabled=false;}
    };
    form.onsubmit=async event=>{
      event.preventDefault();
      const data=new FormData(form);
      const response=q.type==="NAT"?data.get("numeric").trim():data.getAll("response");
      form.inert=true;
      status.textContent="Saving your first attempt…";
      try {
        const {item}=await request("curated-answer",{set:set.id,question:q.id,response,work:work.value,withHelp:helped.checked});
        render(item);
        onSaved(item);
        card.querySelector("details:last-of-type summary")?.focus();
      } catch(error) {status.textContent=error.message;form.inert=false;}
    };
  }
  render(initial);
  return card;
}

function walkthrough(set) {
  const block=node("section");
  block.append(node("h4","Rebuild the argument"),node("p",set.first),
    details("Check the starting point",set.firstAnswer));
  for(const {ask,tip,check} of set.steps??[]) {
    block.append(node("p",ask),details("One hint",tip),details("Check this step",check));
  }
  block.append(details("Compare your reasoning with the full argument",set.idea));
  return block;
}

function setCard(set) {
  const card=node("article","",{class:"repair-card",id:set.id});
  card.append(node("h3",set.title),node("p",set.launch));
  if(set.anchors.length) {
    const links=node("div","",{class:"tools"});
    for(const q of set.anchors) {
      if(mentorView) links.append(node("span","Q"+q.number+(q.done?" reviewed":" awaiting diagnosis")));
      else links.append(link("Diagnose Q"+q.number+(q.blank?" · blank":"")+(q.done?" · done":""),tutorLink(paperId,attemptId,q.number)));
    }
    card.append(links);
  }
  if(!set.ready&&!mentorView) {
    card.append(node("p",set.anchors.filter(q=>q.done).length+" of "+set.anchors.length+
      " original diagnostics done. Complete these conversations to open the concept check and five variations.",{class:"muted"}));
    return card;
  }

  if(set.steps || paperId==="gate-da-mock-05") {
    card.append(walkthrough(set));
  } else {
    const original=node("section");
    original.append(node("h4","Recall the concept"),node("p",set.first),details("Check your first step",set.firstAnswer),
      node("p",set.idea));
    card.append(original);
  }
  const progress=node("p","",{role:"status"});
  const questions=node("details");
  questions.append(node("summary","Open five variations"));
  if(params.get("set")===set.id) questions.open=true;
  const completed=new Map(set.questions.filter(q=>q.submission).map(q=>[q.id,q.submission]));
  function reflectProgress() {
    const independent=[...completed.values()].filter(row=>row.correct&&!row.assisted).length;
    progress.textContent=completed.size+" of "+set.count+" attempted · "+independent+" correct without recorded help.";
  }
  reflectProgress();
  questions.append(progress,...set.questions.map(q=>questionCard(set,q,item=>{
    completed.set(item.id,item.submission);
    reflectProgress();
  })));
  if(set.steps) {
    questions.querySelector("summary").textContent="Try variations 1 and 2 · three more if needed";
    questions.querySelectorAll("article")[2].before(node("h4","Extra practice"));
  }
  card.append(questions);
  if(paperId==="gate-da-mock-06") {
    const trace={38:"alias",48:"insert",61:"tree"}[set.anchors[0].number];
    if(trace) card.append(link("Check your hand trace in the sorting lab","/review-round2/sorting-lab/index.html#"+trace));
    const algorithm={54:"heap",48:"insertion",61:"merge"}[set.anchors[0].number];
    if(algorithm) card.append(link("Check a new input in the sorting debugger","/review-round2/sorting-lab/debugger.html?sort="+algorithm));
  }
  if(set.references.length) {
    const trail=node("div","",{class:"tools"});
    for(const {year,number,label,page,check} of set.references) {
      trail.append(link("Past-paper companion · "+year+" Q"+number,
        "/gate-da-papers/gate-da-"+year+"-question-paper.pdf"+(page?"#page="+page:"")));
      if(label) trail.append(node("span",label,{class:"muted"}));
      if(check) trail.append(details("Check the past-paper solution",check));
    }
    card.append(trail);
  }
  if(set.reflection) card.append(node("h4","Close your notes"),node("p",set.reflection),
    node("p","Write the rule you will use next time and one step that still needs checking. Mark any problem where you used help."));
  if(!mentorView&&set.anchors.length) {
    const retest=node("div","",{class:"tools"});
    for(const q of set.anchors) retest.append(link("Return to Q"+q.number+" for the later redo",tutorLink(paperId,attemptId,q.number)));
    card.append(retest);
  }
  card.append(details("Prompt for more practice",
    "Give me five fresh GATE DA practice problems on "+set.title.toLowerCase()+
    ". Give me two close variants, two transfers and one where I must choose the method. For MSQs ask for evidence on each choice. Use different assumptions or representations across the five. Show one problem at a time and wait for my attempt. "+
    "Ask for my first reasoning step and check it before showing the answer. Verify every choice and numerical answer independently."));
  return card;
}
async function main() {
  if(!timedMocks[paperId]?.targetedRepair) throw Error("Choose a mock with targeted repairs.");
  const title=timedMocks[paperId].title+" · Priority repairs";
  $("target-title").textContent=title;
  document.title=title+" · Aleph";
  $("repair-link").href=studyLink("remedial.html");
  $("forecast-link").href=studyLink("forecast.html");
  const {attempts}=await mockFeedbackRequest(paperId,undefined,mentorView)("study");
  const selected=params.get("mock");
  const attempt=selected?attempts.find(item=>item.attemptId===selected):attempts[0];
  if(!attempt) throw Error("No matching synced submission for this mock.");
  attemptId=attempt.attemptId;
  request=mockFeedbackRequest(paperId,attemptId,mentorView);
  const {sets}=await request("curated-view");
  $("repair-link").href=studyLink("remedial.html",attemptId);
  const priorities=sets.filter(set=>set.day<4);
  const schedule=[2,3].map(day=>{
    const numbers=priorities.filter(set=>set.day===day).map(set=>"Q"+set.anchors[0].number);
    return numbers.length?"Day "+day+" · Allow 30–35 minutes per original and its practice set ("+numbers.join(", ")+"). ":"";
  }).join("");
  const hasMixedRetest=["gate-da-mock-05","gate-da-mock-06","gate-da-mock-07"].includes(paperId);
  $("target-plan").textContent=paperId==="gate-da-mock-07"
    ?"Day 1 · Reconstruct each miss in the tutor before checking the solution. Record the first uncertain step. For each MSQ, give evidence for every option. "+schedule+"Try the first two variations independently. Use the extra three when you needed help. On Day 3, redo the priority originals from memory. Take a break before the timed mixed retest. Use the follow-up sets for any remaining misses."
    :paperId==="gate-da-mock-06"
    ?"Day 1 · Reconstruct each original before checking it. Write down where you first became unsure. "+schedule+"If you already traced the original in the sorting lab, go straight to the first two variations. Otherwise use the lab to check your hand trace. On Day 3, redo the priority originals without notes, then take the mixed retest after a break. Use the follow-ups for questions that still need work."
    :paperId==="gate-da-mock-05"
    ?"Day 1 · Work through the diagnostic questions in order, one group at a time. Reconstruct what you tried before reading a solution. On a multiple-select item, classify each option as supported, ruled out or still open and give your evidence. "+schedule+"Day 3 · Redo the missed originals without notes. For each priority allow 10 minutes for the original, 5 for your own rule, 10 for the first two variations and 5–10 for the past paper. Use the other sets when a redo still needs work."
    :paperId==="gate-da-mock-04"
    ?"On Repair Day 2, spend about 30–40 minutes each on weighted splits and pooled AUC. On Day 3, spend 25–35 minutes on PCA, then redo the missed originals without notes. The four follow-up sets cover the other misses. Open only the sets you can finish and check."
    :"Start with subspaces, conditioning, and classifier decisions on Repair Day 2. On Day 3, work through the graph and SQL sets and use the geometry set for the remaining SVM and k-means gaps. Finish with a no-notes redo of the missed originals.";
  const root=$("target-set-list");
  if(!sets.length) root.append(node("p","None of the targeted questions were missed in this submission."));
  for(const day of [2,3,4]) {
    const group=sets.filter(set=>set.day===day);
    if(!group.length) continue;
    const block=node("div","",{class:"targeted-block"});
    block.append(node("h3",day===4?"Follow-up repairs for the other misses":"Repair Day "+day),...group.map(setCard));
    root.append(block);
  }
  if(hasMixedRetest&&sets.length) {
    const finish=node("section");
    finish.append(node("h3","Day 3 · Independent check"),
      node("p","Allow 5–8 minutes per "+(paperId==="gate-da-mock-05"?"missed":"priority")+" original, including checking. Record any help. After a break, use a clean sheet for the new timed questions. Keep this score separate from your original redos."),
      link("Start the mixed retest · 20 minutes",new URL("mixed-retest.html",new URL(timedMocks[paperId].url,location.href)).href));
    root.append(finish);
  }
  $("target-status").textContent="";
  $("target-sessions").hidden=false;
  if(params.has("set")) $(params.get("set"))?.scrollIntoView();
}
try {await main();}
catch (error) {
  $("target-status").textContent=[401,403].includes(error.status)?connectionHint([error]):error.message;
  if(!mentorView&&(error.status===401||error.status===403)) $("target-status").append(" ",link("Manage score sync","./connect.html"));
}
