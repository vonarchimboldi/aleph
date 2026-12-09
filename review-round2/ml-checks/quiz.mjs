import {first, grade, nextQuestions, topics} from "./bank.mjs";

const storageKey = "aleph.ml-review.generalization.v1";
const $ = id => document.getElementById(id);
const node = (tag, text) => {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  return element;
};

let record = {};
try {
  record = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {
  $("storage-status").textContent = "Browser history is unavailable. This attempt can still be graded and downloaded.";
}
const round = new URLSearchParams(location.search).get("review") === "next" ? "next" : "first";
const questions = round === "first" ? first : nextQuestions(record.first?.results ?? []);
const form = $("quiz");

$("intro").textContent = round === "first"
  ? "Review 1 · Overfitting, underfitting and cross-validation. Choose one answer per question. Allow about 12 minutes."
  : record.first
    ? "Review 2 · Ten fresh questions shaped by your first attempt. Start with the concepts you missed."
    : "Complete Review 1 in this browser to unlock a targeted follow-up.";

function showReport(attempt) {
  form.hidden = true;
  const feedback = $("feedback");
  feedback.replaceChildren();
  feedback.hidden = false;
  const correct = attempt.results.filter(item => item.correct).length;
  const heading = node("h2", correct+" / "+questions.length+" correct");
  heading.id = "feedback-title";
  heading.tabIndex = -1;
  feedback.append(heading);
  const gaps = Object.entries(topics).filter(([topic]) =>
    attempt.results.some(item => !item.correct && item.topic === topic)).map(([,label]) => label);
  feedback.append(node("p", gaps.length ? "Review next: "+gaps.join(" · ") : "Every concept was answered correctly on this attempt."));
  for (const [index, question] of questions.entries()) {
    const item = attempt.results.find(result => result.id === question.id);
    const card = node("article");
    card.className = "feedback-row"+(item.correct ? "" : " missed");
    card.append(node("strong", (index+1)+". "+question.prompt),
      node("p", "You chose: "+question.choices[item.answer]),
      node("p", (item.correct ? "Correct. " : "Correct answer: "+question.choices[question.correct]+". ")+question.why));
    feedback.append(card);
  }
  const download = node("button","Download feedback");
  download.type = "button";
  download.addEventListener("click",()=>{
    const report = {version:1,round,completedAt:attempt.completedAt,correct,total:questions.length,
      results:attempt.results.map(item=>({...item,concept:topics[item.topic]}))};
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const link=node("a");
    link.href=url;
    link.download="aleph-ml-review-"+round+"-feedback.json";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  feedback.append(download);
  if (round === "first") {
    const next = node("a","Open the next review when ready");
    next.href = "?review=next";
    feedback.append(document.createTextNode(" "),next);
  }
  heading.focus();
}

function validAttempt(attempt) {
  return attempt?.results?.length === questions.length && questions.every(question=>
    attempt.results.some(item=>item.id===question.id &&
      Number.isInteger(item.answer) && Boolean(question.choices[item.answer])));
}

if (round === "next" && !record.first) {
  const back = node("a","Open Review 1");
  back.href = location.pathname;
  form.replaceWith(back);
} else if (validAttempt(record[round])) {
  showReport(record[round]);
} else {
  for (const [index, question] of questions.entries()) {
    const fieldset=node("fieldset");
    fieldset.append(node("legend",(index+1)+". "+question.prompt));
    question.choices.forEach((choice,i)=>{
      const label=node("label");
      const option=node("input");
      option.type="radio";
      option.name=question.id;
      option.value=String(i);
      option.required=true;
      label.append(option,node("span",choice));
      fieldset.append(label);
    });
    form.append(fieldset);
  }
  const submit=node("button","Submit and reveal feedback");
  form.append(submit);
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const answers=Object.fromEntries(Array.from(new FormData(form),([id,value])=>[id,Number(value)]));
    const attempt={completedAt:new Date().toISOString(),results:grade(questions,answers)};
    record[round]=attempt;
    try {
      localStorage.setItem(storageKey,JSON.stringify(record));
    } catch {
      $("storage-status").textContent="This browser could not retain your attempt. Download feedback before closing the page.";
    }
    showReport(attempt);
  });
}
