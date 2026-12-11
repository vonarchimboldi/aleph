import {durationMs, gradeAttempt, questions, reviewFocus, topics} from "./days-1-3-bank.mjs";
import {validNumeric} from "../../mock-prep/mock-01/scoring.mjs";

const storageKey = "aleph.ml-review.days-1-3.v1";
const $ = id => document.getElementById(id);
const paper = $("paper");
const confirm = $("confirm");
const timer = $("timer");
let interval;
let attempt = null;

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function storageWarning() {
  $("storage-status").hidden = false;
  $("storage-status").textContent =
    "This browser could not save your attempt. Keep this page open and download your feedback when you finish.";
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && Number.isFinite(saved.startedAt) && saved.responses && saved.unsure) attempt = saved;
} catch {
  storageWarning();
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(attempt));
  } catch {
    storageWarning();
  }
}

function renderTable(data) {
  const wrap = element("div");
  wrap.className = "table-wrap";
  const table = element("table");
  table.createCaption().textContent = data.caption;
  const header = table.createTHead().insertRow();
  for (const title of data.headers) {
    const th = element("th", title);
    th.scope = "col";
    header.append(th);
  }
  const body = table.createTBody();
  for (const cells of data.rows) {
    const row = body.insertRow();
    for (const value of cells) row.insertCell().textContent = value;
  }
  wrap.append(table);
  return wrap;
}

function renderQuestion(question, index) {
  const card = element("fieldset");
  card.dataset.question = question.id;
  card.append(element("legend", `Q${index + 1} · ${question.type} · ${question.marks} ${question.marks === 1 ? "mark" : "marks"}`));
  card.append(element("p", question.prompt));
  if (question.table) card.append(renderTable(question.table));
  if (question.type === "NAT") {
    const label = element("label", "Your number");
    label.className = "numeric-answer";
    const input = element("input");
    input.type = "text";
    input.name = question.id;
    input.inputMode = "decimal";
    input.autocomplete = "off";
    input.value = attempt.responses[question.id] ?? "";
    label.append(input);
    card.append(label);
  } else {
    for (const [i, option] of question.options.entries()) {
      const letter = "ABCD"[i];
      const input = element("input");
      input.type = question.type === "MCQ" ? "radio" : "checkbox";
      input.name = question.id;
      input.value = letter;
      input.checked = (attempt.responses[question.id] ?? []).includes(letter);
      const label = element("label");
      label.append(input, element("span", `${letter}. ${option}`));
      card.append(label);
    }
  }
  const unsure = element("input");
  unsure.type = "checkbox";
  unsure.dataset.unsure = "";
  unsure.checked = Boolean(attempt.unsure[question.id]);
  const label = element("label");
  label.append(unsure, element("span", "I’m unsure about this one"));
  const clear = element("button", "Clear answer");
  clear.type = "button";
  clear.dataset.clear = "";
  card.append(label, clear);
  return card;
}

function answered() {
  return Object.keys(attempt.responses).length;
}

function refreshCount() {
  $("answered").textContent = `${answered()} of ${questions.length} answered`;
}

function tick() {
  const remaining = Math.max(0, Math.ceil((attempt.startedAt + durationMs - Date.now()) / 1000));
  timer.textContent = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  timer.toggleAttribute("data-low", remaining <= 60);
  if (remaining === 0) {
    submit(true);
    return false;
  }
  return true;
}

function startSitting() {
  $("before").hidden = true;
  $("sitting").hidden = false;
  paper.replaceChildren(...questions.map(renderQuestion));
  refreshCount();
  if (tick()) interval = setInterval(tick, 250);
}

function capture(event) {
  const field = event.target.closest("[data-question]");
  if (!field || attempt.submittedAt || !tick()) return;
  const id = field.dataset.question;
  if (event.target.matches("[data-unsure]")) {
    if (event.target.checked) attempt.unsure[id] = true;
    else delete attempt.unsure[id];
  } else {
    const answer = event.target.type === "text"
      ? event.target.value.trim()
      : [...field.querySelectorAll("input[name]:checked")].map(input => input.value);
    if (answer.length) attempt.responses[id] = answer;
    else delete attempt.responses[id];
  }
  save();
  refreshCount();
}

function submit(expired) {
  if (attempt.submittedAt) return;
  attempt.expired = expired;
  attempt.submittedAt = expired ? attempt.startedAt + durationMs : Date.now();
  save();
  clearInterval(interval);
  if (confirm.open) confirm.close();
  showFeedback();
}

function displayAnswer(question, answer) {
  if (answer === null) return "Blank";
  if (question.type === "NAT") {
    return Array.isArray(answer) ? String(answer[0]) : answer;
  }
  return answer.map(letter => `${letter}. ${question.options["ABCD".indexOf(letter)]}`).join(" · ");
}

function showFeedback() {
  $("before").hidden = true;
  $("sitting").hidden = true;
  const feedback = $("feedback");
  feedback.hidden = false;
  const results = gradeAttempt(attempt.responses, attempt.unsure);
  const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);
  const scoreThirds = results.reduce((sum, result) => sum + result.thirds, 0);
  const score = new Intl.NumberFormat("en", {maximumFractionDigits: 2}).format(scoreThirds / 3);
  const correct = results.filter(result => result.correct).length;
  const skipped = results.filter(result => result.skipped).length;
  const title = element("h2", `${score} / ${totalMarks} marks`);
  title.id = "feedback-title";
  title.tabIndex = -1;
  const summary = element("p", `${correct} correct · ${results.length - correct - skipped} wrong · ${skipped} blank${attempt.expired ? " · Time expired" : ""}`);
  const breakdown = element("ul");
  for (const [id, label] of Object.entries(topics)) {
    const group = results.filter(result => result.topic === id);
    breakdown.append(element("li", `${label}. ${group.filter(result => result.correct).length} of ${group.length} correct.`));
  }
  const focus = reviewFocus(results);
  const repairs = element("ol");
  for (const result of focus) {
    const question = questions.find(q => q.id === result.id);
    const index = questions.indexOf(question);
    const line = element("li");
    const link = element("a", `Q${index + 1} · ${result.skill}`);
    link.href = `#result-${result.id}`;
    line.append(link, element("div", question.repair));
    repairs.append(line);
  }
  const download = element("button", "Download feedback for the next review");
  download.type = "button";
  download.addEventListener("click", () => {
    const report = {
      version: 1, mock: "ml-days-1-3", startedAt: new Date(attempt.startedAt).toISOString(),
      submittedAt: new Date(attempt.submittedAt).toISOString(), expired: attempt.expired,
      scoreThirds, totalMarks, focus: focus.map(result => result.id), results
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], {type: "application/json"}));
    const link = element("a");
    link.href = url;
    link.download = "aleph-ml-days-1-3-feedback.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  feedback.replaceChildren(title, summary, breakdown, element("h2", "What to review next"),
    focus.length ? repairs : element("p", "You got every question right and marked none as unsure."),
    download, element("h2", "Answers and explanations"));
  for (const [index, question] of questions.entries()) {
    const result = results[index];
    const card = element("article");
    card.id = `result-${result.id}`;
    card.className = result.correct ? "feedback-row" : "feedback-row missed";
    const state = result.correct ? "Correct" : result.skipped ? "Blank" : "Incorrect";
    const answer = result.answer !== null && question.type === "NAT" && !validNumeric(result.answer)
      ? `${result.answer} (enter a decimal or whole number)`
      : displayAnswer(question, result.answer);
    card.append(element("strong", `Q${index + 1} · ${state} · ${result.earned} marks`),
      element("p", question.prompt));
    if (question.table) card.append(renderTable(question.table));
    card.append(element("p", `Your answer: ${answer}${result.unsure ? " · Marked unsure" : ""}`),
      element("p", `Answer: ${displayAnswer(question, question.key)}`), element("p", question.why));
    feedback.append(card);
  }
  title.focus();
}

paper.addEventListener("input", capture);
paper.addEventListener("submit", event => event.preventDefault());
paper.addEventListener("click", event => {
  const button = event.target.closest("[data-clear]");
  if (!button || attempt.submittedAt || !tick()) return;
  const field = button.closest("[data-question]");
  for (const input of field.querySelectorAll("input[name]")) {
    if (input.type === "text") input.value = "";
    else input.checked = false;
  }
  delete attempt.responses[field.dataset.question];
  save();
  refreshCount();
});
$("finish").addEventListener("click", () => {
  if (!tick()) return;
  const blank = questions.length - answered();
  $("submit-summary").textContent = blank
    ? `${blank} ${blank === 1 ? "question is" : "questions are"} blank.`
    : "You answered every question.";
  confirm.returnValue = "";
  confirm.showModal();
});
confirm.addEventListener("close", () => {
  if (confirm.returnValue === "submit" && tick()) submit(false);
});
$("start").addEventListener("click", () => {
  attempt = {startedAt: Date.now(), responses: {}, unsure: {}};
  save();
  startSitting();
  $("finish").focus();
});

if (attempt?.submittedAt) showFeedback();
else if (attempt) startSitting();
else $("start").disabled = false;
