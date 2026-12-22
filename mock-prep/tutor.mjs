import {mockFeedbackRequest,readTutorWorking} from "./feedback.mjs?v=5";
import {attemptKey,syncAttempt,syncAnswerSheet} from "./capture.mjs";
import {readBackup,storageKey,targetedRepairLink,timedMocks} from "./model.mjs";

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const paper=params.get("paper"),attempt=params.get("mock");
const request=mockFeedbackRequest(paper,attempt);
const root=$("conversation");
let current,overview,busy=false,working={},generation=0;

function node(tag,text,attrs={}) {
  const element=document.createElement(tag);
  if(text) element.textContent=text;
  for(const [key,value] of Object.entries(attrs)) element.setAttribute(key,value);
  return element;
}
function button(label,fn,quiet=false) {
  const element=node("button",label,{type:"button",class:quiet?"quiet":""});
  element.onclick=fn;
  return element;
}
function announce(message,error=false) {
  $("status").textContent=message;
  $("status").classList.toggle("error",error);
}
function select(label,choices) {
  const field=node("label",label);
  const input=node("select","",{required:""});
  input.append(new Option("Choose one",""),...Object.entries(choices).map(([id,name])=>new Option(name,id)));
  field.append(input);
  return {field,input};
}
function showQuestion(question) {
  const fragment=document.createDocumentFragment();
  fragment.append(node("p",question.prompt,{class:"worked-prompt"}));
  if(question.options) fragment.append(node("ol","",{type:"A"}));
  if(question.options) fragment.lastChild.append(...question.options.map(option=>node("li",option,{class:"worked-prompt"})));
  return fragment;
}
const labels={
  knowledge:"Knowledge gap",misconception:"Conceptual misconception",representation:"Representation difficulty",
  strategy:"Strategy difficulty",assumption:"Missed assumption",execution:"Calculation or execution slip",
  timing:"Timing decision",confidence:"Confidence or attempt decision",unclear:"Cause uncertain","not-covered":"Not yet covered"
};
const sessionRows=()=>overview?.sessions.flat()??[];
function localMock() {
  try {return readBackup(JSON.parse(localStorage.getItem(storageKey)||"null")).find(mock=>mock.id===attempt);}
  catch {return null;}
}
async function loadOverview() {
  try {return await request("tutor-list");}
  catch(error) {
    if(error.status!==404) throw error;
    const raw=localStorage.getItem(attemptKey(paper));
    const sitting=raw?JSON.parse(raw):null;
    const sheet=localMock();
    if(sitting?.id===attempt && sitting.finished) await syncAttempt(paper,sitting);
    else if(sheet?.paper===paper && sheet.sheetOnly && sheet.snapshot) await syncAnswerSheet(sheet);
    else throw error;
    return request("tutor-list");
  }
}
async function updateOverview() {
  overview=await loadOverview();
  const section=$("sessions");
  const all=sessionRows();
  section.replaceChildren(node("h2","Three diagnostic sessions"),
    node("p",all.length?all.filter(q=>q.stage==="done").length+" of "+all.length+" missed questions reviewed."
      :"This submission has no missed questions."));
  overview.sessions.forEach((part,index)=>{
    const line=node("div","",{class:"tutor-session"});
    line.append(node("h3","Session "+(index+1)),
      node("p",part.length?part.filter(q=>q.stage==="done").length+" of "+part.length+" finished":"No questions in this session.",{class:"muted"}));
    if(part.length) {
      const choices=node("div","",{class:"questions"});
      for(const q of part) {
        const choice=button("Q"+q.number+(q.blank?" · blank":""),()=>void open(q.number),true);
        choice.dataset.done=String(q.stage==="done");
        choice.setAttribute("aria-label","Question "+q.number+(q.blank?", blank":"")+", "+q.stage);
        if(current?.row.number===q.number) choice.setAttribute("aria-current","true");
        choices.append(choice);
      }
      line.append(choices);
    }
    section.append(line);
  });
  section.hidden=false;
  renderLearning();
  renderConcepts();
}

function renderLearning() {
  const section=$("learning"),counts=overview.learning;
  section.hidden=!overview.causes.length;
  section.replaceChildren(node("h2","What the tutor learned"),
    node("p","Confirmed, revised, and challenged diagnoses stay distinct. Practice outcomes and original retests inform which ideas to check in later mocks."));
  const list=node("ul");
  for(const row of overview.causes) {
    list.append(node("li",labels[row.category]+" · "+row.questions+" question"+(row.questions===1?"":"s")+
      " · "+Number(row.lost.toFixed(2))+" marks lost"));
  }
  section.append(list,node("p",counts.confirmed+" diagnoses confirmed · "+counts.refined+" partly supported · "+counts.challenged+" disputed"),
    node("p",counts.independentPractice+" of "+counts.practiceChecked+" practice self-checks solved independently · "+
      counts.independentRetests+" of "+counts.retests+" original retests correct without notes"));
}

async function refreshLearning() {
  overview=await loadOverview();
  renderLearning();
}

function reactionForm(number,item) {
  const panel=node("details");
  panel.append(node("summary","Does this diagnosis fit your original attempt?"));
  panel.open=Boolean(item.reaction);
  const form=node("form","",{class:"tutor-answer"});
  const reaction=select("Your judgment",{fits:"Yes",partly:"Partly",disagree:"No"});
  const label=node("label","What did the tutor miss or get right?");
  const note=node("textarea","",{rows:"2",maxlength:"850"});
  label.append(note);
  reaction.input.value=item.reaction?.result??"";
  note.value=item.reaction?.note??"";
  const status=node("p",item.reaction?"Your feedback is saved.":"",{role:"status"});
  form.append(reaction.field,label,node("button","Save diagnosis feedback",{type:"submit"}),status);
  form.onsubmit=async event=>{
    event.preventDefault();
    if(busy) return;
    busy=true;
    form.inert=true;
    try {
      current=await request("tutor-reaction",{number,result:reaction.input.value,note:note.value});
      await updateOverview();
      renderQuestion();
      announce("Your feedback on the diagnosis is saved.");
    } catch(error) {status.textContent=error.message;}
    finally {busy=false;form.inert=false;}
  };
  panel.append(form);
  if(item.reaction?.result==="disagree") panel.append(node("p","This cause is treated as uncertain while your correction is unresolved."));
  if(["partly","disagree"].includes(item.reaction?.result)&&item.reaction.note) {
    panel.append(button("Reconsider with my correction",()=>void advance(number,"tutor-reconsider")));
  }
  if(item.reconsidered) panel.append(node("p","The tutor has reconsidered this diagnosis. Your original replies are preserved.",{class:"muted"}));
  return panel;
}

function retestForm(row,item) {
  const panel=node("details");
  panel.append(node("summary","Redo the original question"));
  if(item.retest) {
    const {answer,correct,independent}=item.retest;
    panel.append(node("p",answer+" · "+(correct?"Correct":"Still needs practice")+
      (independent?" · Without notes":" · With help")));
    return panel;
  }
  const form=node("form","",{class:"tutor-answer"});
  const prompt=row.type==="NAT"?"Your new numerical answer":row.type==="MCQ"?"Your new answer letter":"Your new answer letters (for example AC)";
  const label=node("label",prompt);
  const answer=node("input","",{maxlength:"40",required:""});
  label.append(answer);
  const help=select("How did you redo it?",{independent:"Without notes or help",help:"With notes or help"});
  const status=node("p","",{role:"status"});
  form.append(label,help.field,node("button","Score this retest",{type:"submit"}),status);
  panel.append(form);
  form.onsubmit=async event=>{
    event.preventDefault();
    if(busy) return;
    busy=true;
    form.inert=true;
    try {
      current=await request("tutor-retest",{number:row.number,answer:answer.value,independent:help.input.value==="independent"});
      await refreshLearning();
      renderQuestion();
      root.querySelector("[data-retest]").open=true;
    } catch(error) {status.textContent=error.message;}
    finally {busy=false;form.inert=false;}
  };
  return panel;
}

async function open(number) {
  if(busy) return;
  const version=++generation;
  announce("Opening question…");
  try {
    const next=await request("tutor-question",{number});
    if(version!==generation) return;
    current=next;
    for(const choice of $("sessions").querySelectorAll("[aria-current]")) choice.removeAttribute("aria-current");
    const active=[...$("sessions").querySelectorAll("button")].find(choice=>choice.getAttribute("aria-label").startsWith("Question "+number+","));
    active?.setAttribute("aria-current","true");
    renderQuestion(true);
    announce("");
  } catch(error) {if(version===generation) announce(error.message,true);}
}
function renderQuestion(focus=false) {
  const {question,row,item,firstPrompt}=current;
  const heading=node("h2","Question "+row.number,{tabindex:"-1"});
  root.replaceChildren(heading,showQuestion(question),node("p",row.answer?"Your submitted answer was "+row.answer+".":"You left this question blank."));
  for(const turn of item?.turns??[]) {
    const prior=node("div","",{class:"log-prompt"});
    prior.append(node("p",turn.prompt),node("p",turn.answer,{class:"worked-prompt"}));
    root.append(prior);
  }
  root.hidden=false;
  if(focus) heading.focus();
  if(item?.diagnosis) {
    const d=item.diagnosis;
    root.append(node("h3",labels[d.category]??"Cause uncertain"),node("p",d.evidence),node("p",d.firstIssue),
      node("p",d.explanation),node("p",d.repair));
    if(item.exposure==="yes") root.append(node("p","You reported seeing the solution before reconstructing your approach.",{class:"muted"}));
    const reveal=button("Open worked answer",async()=>{
      reveal.disabled=true;
      try {
        const {solution}=await request("tutor-solution",{number:row.number});
        reveal.replaceWith(node("p","Answer "+(row.type==="NAT"?solution.answer[0]:solution.answer.join(", "))+
          "\n"+solution.why,{class:"worked-prompt"}));
      } catch(error) {announce(error.message,true);reveal.disabled=false;}
    },true);
    const all=sessionRows(),i=all.findIndex(q=>q.number===row.number);
    const next=all.slice(i+1).find(q=>q.stage!=="done")??all.find(q=>q.stage!=="done");
    root.append(reactionForm(row.number,item),reveal);
    if(overview.finished) {
      const retest=retestForm(row,item);
      retest.dataset.retest="";
      root.append(retest);
    }
    if(next) root.append(button("Next unfinished question",()=>void open(next.number)));
    return;
  }

  if(item && (item.turns.length===2 || !item.followUp)) {
    const waiting=button(item.turns.length===2||item.coverage==="not-covered"?"Finish diagnosis":"Ask my follow-up",()=>void advance(row.number));
    root.append(node("p","Your response is saved."),waiting);
    return;
  }

  const form=node("form","",{class:"tutor-answer"});
  const label=node("label",item?.followUp??firstPrompt);
  const response=node("textarea","",{rows:"4",maxlength:"1700",required:""});
  label.append(response);
  const coverage=select("Had you covered this topic before the mock?",{covered:"Yes","not-covered":"No",unsure:"I’m unsure"});
  const exposure=select("Have you seen the worked solution for this question?",{no:"No",yes:"Yes",unsure:"I’m unsure"});
  if(!item) form.append(coverage.field,exposure.field);
  const noRecall=button("I can’t reconstruct my attempt",()=>{
    response.value="I can’t reconstruct what I did during the mock.";
    response.focus();
  },true);
  form.append(label,node("div","",{class:"tools"}));
  form.lastChild.append(node("button","Save response and continue",{type:"submit"}),noRecall);
  form.onsubmit=async event=>{
    event.preventDefault();
    if(busy) return;
    busy=true;
    form.inert=true;
    announce("Saving your response…");
    try {
      current=await request("tutor-answer",{number:row.number,turn:item?1:0,answer:response.value,
        ...(item?{}:{coverage:coverage.input.value,exposure:exposure.input.value,working:working[row.number]??""})});
      renderQuestion();
    } catch(error) {announce(error.message,true);return;}
    finally {busy=false;form.inert=false;}
    await advance(row.number);
  };
  root.append(form);
}
async function advance(number,action="tutor-advance") {
  if(busy) return;
  busy=true;
  root.inert=true;
  announce("The tutor is reading your saved response…");
  try {
    current=await request(action,{number});
    if(current.item?.diagnosis) await updateOverview();
    renderQuestion(true);
    announce(current.item?.diagnosis?"Diagnosis saved.":"Follow-up ready.");
  } catch(error) {announce(error.message+" Your response is saved. Retry this step.",true);}
  finally {busy=false;root.inert=false;}
}
function details(label,text) {
  const card=node("details");
  card.append(node("summary",label),node("p",text,{class:"worked-prompt"}));
  return card;
}
function variationCard(variation,index,number,onAttempt) {
  const card=node("article","",{class:"repair-card"});
  card.append(node("h4","Variation "+(index+1)),node("p",variation.prompt,{class:"worked-prompt"}));
  function reveal(worked,response,prior) {
    card.append(details("Your saved working",response),details("Check the worked answer",worked));
    const form=node("form","",{class:"tutor-answer"});
    const finding=select("How did your attempt go?",{
      independent:"Correct on my own","with-help":"Correct with help",retry:"Still need practice"
    });
    finding.input.value=prior?.result??"";
    const label=node("label","What helped or got in the way? (optional)");
    const note=node("textarea","",{rows:"2",maxlength:"650"});
    label.append(note);
    note.value=prior?.note??"";
    const status=node("p",prior?"Your self-check is saved.":"",{role:"status"});
    form.append(finding.field,label,node("button","Save practice self-check",{type:"submit"}),status);
    form.onsubmit=async event=>{
      event.preventDefault();
      form.inert=true;
      try {
        await request("tutor-practice-check",{number,index,result:finding.input.value,note:note.value});
        status.textContent="Your self-check is saved.";
        await refreshLearning();
      } catch(error) {status.textContent=error.message;}
      finally {form.inert=false;}
    };
    card.append(form);
  }
  if(variation.response) reveal(variation.worked,variation.response,variation.check);
  else {
    const form=node("form","",{class:"tutor-answer"});
    const label=node("label","Your attempt");
    const answer=node("textarea","",{required:"",rows:"3",maxlength:"1700"});
    label.append(answer);
    form.append(label,node("button","Save attempt and unlock answer",{type:"submit"}));
    const status=node("p","",{role:"status"});
    form.append(status);
    form.onsubmit=async event=>{
      event.preventDefault();
      form.inert=true;
      status.textContent="Saving your attempt…";
      try {
        const result=await request("tutor-practice",{number,index,answer:answer.value});
        form.remove();
        reveal(result.worked,result.response);
        onAttempt();
        card.querySelector("details:last-of-type summary")?.focus();
      } catch(error) {status.textContent=error.message;}
      finally {form.inert=false;}
    };
    card.append(form);
  }
  return card;
}
function renderConcepts() {
  const section=$("concepts");
  section.hidden=false;
  section.replaceChildren(node("h2","Concept review and variations"));
  if(!overview.finished) {
    section.append(node("p","Finish the missed questions in the three sessions to identify which concepts need review."));
    return;
  }
  if(!overview.concepts.length) {
    section.append(node("p","The saved diagnoses did not establish a conceptual or execution issue that needs targeted practice."));
    return;
  }
  for(const concept of overview.concepts) {
    const card=node("article","",{class:"repair-card",id:"concept-"+concept.number});
    card.append(node("h3",concept.topic),node("p",concept.subject+" · Original question "+concept.number));
    const status=node("p","",{role:"status"});
    const start=button("Open explanation and five variations",async()=>{
      start.disabled=true;
      status.textContent="Preparing the worked steps and practice…";
      try {
        const {pack}=await request("tutor-pack",{number:concept.number});
        card.replaceChildren(node("h3",concept.topic),node("p",pack.concept),node("p",pack.whereItAppeared));
        card.append(node("h4","Work through the original idea"));
        for(const step of pack.steps) {
          card.append(node("p",step.prompt),details("Check this step",step.worked));
        }
        card.append(node("h4","Try five variations"),node("p","Write your attempt before opening each AI-generated worked answer.",{class:"muted"}));
        let attempted=pack.variations.filter(variation=>variation.response).length;
        const progress=node("p",attempted+" of 5 variations attempted.",{role:"status"});
        card.append(progress);
        pack.variations.forEach((variation,index)=>card.append(variationCard(variation,index,concept.number,()=>{
          progress.textContent=++attempted+" of 5 variations attempted.";
        })));
        card.append(details("Prompt for more practice",pack.practicePrompt),button("Go to original retest",async()=>{
          await open(concept.number);
          const retest=root.querySelector("[data-retest]");
          if(retest) retest.open=true;
        },true));
      } catch(error) {status.textContent=error.message;start.disabled=false;}
    });
    card.append(start,status);
    section.append(card);
  }
}

async function init() {
  if(!Object.hasOwn(timedMocks,paper)||!attempt) {announce("Open a submitted mock from Mock Tests to start its diagnostic.",true);return;}
  const query=new URLSearchParams({mock:attempt,paper,sheet:"1"});
  $("attempt-name").textContent=timedMocks[paper].title;
  $("sheet-link").href="./index.html?"+query;
  $("practice-link").href="./remedial.html?mock="+encodeURIComponent(attempt);
  if(timedMocks[paper].targetedRepair) {
    $("priority-link").href=targetedRepairLink(paper,attempt);
    $("priority-link").hidden=false;
  }
  const reader=$("read-working");
  reader.hidden=false;
  reader.onclick=async()=>{
    reader.disabled=true;
    announce("Reading the original working…");
    try {
      const notes=await readTutorWorking(localMock()??{id:attempt,paper},message=>announce(message));
      if(notes) working=notes;
      announce(notes?Object.keys(notes).length+" questions have readable working. It will accompany new conversations.":
        "There is no answer sheet attached in this browser. You can still type your reasoning.");
    } catch(error) {announce(error.message,true);}
    finally {reader.disabled=false;}
  };
  try {
    await updateOverview();
    const target=sessionRows().find(q=>q.number===Number(params.get("question")))??sessionRows().find(q=>q.stage!=="done");
    if(target) await open(target.number);
    if(location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch(error) {
    announce(error.message,true);
    if(error.status===401 || error.status===403) $("status").append(" ",node("a","Connect this browser",{href:"./connect.html"}));
  }
}
void init();
