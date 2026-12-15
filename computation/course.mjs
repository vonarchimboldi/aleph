import {lessons, dueReviews} from "./lessons.mjs";
import {debriefs} from "./debriefs.mjs";

const storageKey = "aleph.computation.journal.v1";
const $ = id => document.getElementById(id);
const make = (tag, value) => {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  return node;
};
let journal = {};
let storageAvailable = true;
try {
  journal = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
  if (typeof journal !== "object" || Array.isArray(journal)) journal = {};
} catch {
  storageAvailable = false;
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(journal));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
}
function completed() {
  return Object.keys(journal).map(Number).filter(day => journal[day]?.completedAt);
}
function nextDay() {
  return lessons.findIndex((_, index) => !journal[index+1]?.completedAt)+1 || lessons.length;
}
function status(text="") {
  $("status").textContent = !storageAvailable
    ? "This browser could not save progress. Download the journal before leaving this page."
    : text;
}
function navigate(day, focus=false) {
  if (location.hash !== "#day-"+day) history.pushState(null, "", "#day-"+day);
  render(day);
  if (focus) $("lesson-title").focus();
}
function field(form, name, label, value, onEdit) {
  const heading = make("label",label), entry = make("textarea");
  entry.id=name;
  heading.htmlFor=name;
  entry.name=name;
  entry.rows=3;
  entry.required=true;
  entry.value=value || "";
  entry.addEventListener("input", () => {
    entry.setCustomValidity("");
    onEdit(entry.value);
  });
  form.append(heading,entry);
  return entry;
}
function validate(entry) {
  if (entry.value.trim()) return true;
  entry.setCustomValidity("Write a short answer first.");
  entry.reportValidity();
  return false;
}
function refreshProgress() {
  const finished=completed();
  $("progress").textContent = finished.length+" of "+lessons.length+
    " lessons recorded. Drafts and reflections stay in this browser.";
  for (const [index,option] of [...$("lesson-picker").options].entries()) {
    option.textContent = "Day "+(index+1)+" · "+lessons[index].title+
      (finished.includes(index+1)?" ✓":"");
  }
}
function debriefFor(lesson, record) {
  const [approach, purpose, check]=debriefs[lesson.euler];
  const section=make("section"), worked=make("details");
  section.id="lesson-debrief";
  worked.append(make("summary","Read the worked solution"),make("p",approach),
    make("h4","Check your result"),make("p",check));
  worked.addEventListener("toggle",()=>{
    if(worked.open&&!record.debriefOpenedAt) {
      record.debriefOpenedAt=new Date().toISOString();
      save();
      if(!storageAvailable) status();
    }
  });
  section.append(make("h3","Why this exercise matters"),make("p",purpose),worked);
  return section;
}
function render(day) {
  const lesson=lessons[day-1];
  const record=journal[day] ??= {};
  $("lesson-picker").value=String(day);
  refreshProgress();
  const article=make("article"), headline=make("h2","Day "+day+" · "+lesson.title);
  headline.id="lesson-title";
  headline.tabIndex=-1;
  article.append(headline,make("p",lesson.mission));
  const source=make("a","Open Project Euler problem "+lesson.euler);
  source.href="https://projecteuler.net/problem="+lesson.euler;
  source.target="_blank";
  source.rel="noopener noreferrer";
  article.append(source);
  if(lesson.needs.length){
    const dependencies=make("p","Bring your Python work from ");
    for (const [i,prior] of lesson.needs.entries()) {
      if (i) dependencies.append(", ");
      const link=make("a","Day "+prior);
      link.href="#day-"+prior;
      dependencies.append(link);
    }
    article.append(dependencies);
  }
  const reviews=dueReviews(completed(),day);
  if(reviews.length){
    const review=make("details");
    review.append(make("summary","Recall from earlier lessons"));
    for(const prior of reviews)
      review.append(make("p","Day "+prior+" · Without notes: "+lessons[prior-1].reflect));
    article.append(review);
  }
  const prediction=make("section");
  prediction.append(make("h3","Predict on paper"),make("p",lesson.predict));
  const start=make("form");
  const before=field(start,"prediction","Your prediction and why",record.prediction,value=>{
    record.prediction=value;
    save();
    status();
  });
  const peek=make("button","Check the small case");
  start.append(peek);
  const answer=make("p",lesson.check);
  answer.className="check";
  const work=make("section");
  work.append(make("h3","Write the Python and test it"),make("p",lesson.build),
    make("p","Save your code in the same Python project you use for the rest of the course. Keep the simple version or a test for comparison."));
  const hint=make("details");
  hint.className="hint";
  hint.append(make("summary","Show a hint"),make("p",lesson.hint));
  hint.addEventListener("toggle",()=>{
    if(hint.open) {
      record.hintOpened=true;
      save();
      status();
    }
  });
  work.append(hint,make("h3","Change one requirement"),make("p",lesson.change),
    make("h3","Explain what the evidence changed"),make("p",lesson.reflect));
  const finish=make("form");
  function draft(name) {
    return value=>{
      record[name]=value;
      save();
      status();
    };
  }
  const evidence=field(finish,"evidence","A test you ran or where you got stuck",record.evidence,draft("evidence"));
  const reflection=field(finish,"reflection","Your explanation",record.reflection,draft("reflection"));
  const transfer=field(finish,"transfer","What happened after the requirement changed, or what would you try?",record.transfer,draft("transfer"));
  const ratingLabel=make("label","How much help did you use?");
  ratingLabel.htmlFor="support";
  const support=make("select");
  support.id="support";
  support.required=true;
  for(const [value,label] of [
    ["","Choose one"],["solo","I worked it out independently"],["hint","A hint or discussion helped"],
    ["worked","I needed part of the method shown"],["stuck","I still have a question or need help"]
  ]){
    const option=make("option",label);
    option.value=value;
    support.append(option);
  }
  support.value=record.support || "";
  support.addEventListener("change",()=>draft("support")(support.value));
  const submit=make("button",record.completedAt?"Update journal entry":"Record this attempt");
  const advance=make("button",day===lessons.length?"Back to course start":"Go to Day "+(day+1));
  advance.type="button";
  advance.hidden=!record.completedAt;
  advance.addEventListener("click",()=>navigate(day===lessons.length?1:day+1,true));
  finish.append(ratingLabel,support,submit,advance);
  work.append(finish);
  let debrief;
  function showDebrief() {
    if(record.completedAt&&!debrief) {
      debrief=debriefFor(lesson,record);
      article.append(debrief);
    }
  }
  function showCheck() {
    answer.hidden=!record.checked;
    work.hidden=!record.checked;
    start.hidden=Boolean(record.checked);
    if(record.checked) beforeNote.textContent="Your prediction: "+record.prediction;
    beforeNote.hidden=!record.checked;
  }
  const beforeNote=make("p");
  beforeNote.className="journal";
  start.addEventListener("submit",event=>{
    event.preventDefault();
    if(!validate(before)) return;
    record.prediction=before.value.trim();
    record.checked=true;
    save();
    status();
    showCheck();
    answer.tabIndex=-1;
    answer.focus();
  });
  finish.addEventListener("submit",event=>{
    event.preventDefault();
    if (![evidence,reflection,transfer].every(validate)) return;
    if(!record.completedAt) {
      record.completedAt=new Date().toISOString();
      record.firstAttempt={
        evidence:evidence.value.trim(),reflection:reflection.value.trim(),transfer:transfer.value.trim(),
        support:support.value,recordedAt:record.completedAt
      };
    }
    save();
    refreshProgress();
    status("Attempt recorded. The explanation and worked solution are ready.");
    submit.textContent="Update journal entry";
    advance.hidden=false;
    showDebrief();
    debrief.querySelector("summary").focus();
  });
  prediction.append(start,beforeNote,answer);
  showCheck();
  article.append(prediction,work);
  showDebrief();
  $("lesson").replaceChildren(article);
  status();
}
function dayFromHash() {
  const parsed=Number(location.hash.match(/^#day-(\d+)$/)?.[1]);
  return parsed>=1 && parsed<=lessons.length ? parsed : nextDay();
}
for(let day=1;day<=lessons.length;day++){
  const option=make("option");
  option.value=String(day);
  $("lesson-picker").append(option);
}
$("lesson-picker").addEventListener("change",event=>navigate(Number(event.target.value),true));
$("resume").addEventListener("click",()=>navigate(nextDay(),true));
$("download").addEventListener("click",()=>{
  const entries=Object.entries(journal).filter(([,entry])=>Object.keys(entry).length).map(([day,entry])=>({
    day:Number(day),lesson:lessons[Number(day)-1]?.title,...entry
  }));
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,entries},null,2)],{type:"application/json"}));
  const a=make("a");
  a.href=url;
  a.download="art-of-computation-journal.json";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
window.addEventListener("hashchange",()=>render(dayFromHash()));
render(dayFromHash());
