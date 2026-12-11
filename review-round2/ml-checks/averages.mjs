import {check, experiments} from "./averages-bank.mjs";

const storageKey = "aleph.ml-review.averages.v1";
const $ = id => document.getElementById(id);
const record = {predictions: {}, sliders: {}, answers: {}, reflection: "", checkedAt: null};

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function storageWarning() {
  $("storage-status").textContent = "This browser could not save your work. Download your notes before leaving.";
  $("storage-status").hidden = false;
}

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) Object.assign(record, saved);
} catch {
  storageWarning();
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(record));
  } catch {
    storageWarning();
  }
}

function renderOptions(item, answer, locked) {
  return item.choices.map((choice, index) => {
    const input = element("input");
    input.type = "radio";
    input.name = item.id;
    input.value = String(index);
    input.required = index === 0;
    input.checked = answer === index;
    input.disabled = locked;
    const label = element("label");
    label.append(input, element("span", choice));
    return label;
  });
}

function paintComparison(result, data) {
  const compare = element("div");
  compare.className = "comparison";
  for (const measurement of data.rows) {
    const line = element("div");
    const label = element("div");
    label.className = "measure-label";
    label.append(element("span", measurement.label), element("strong", measurement.display));
    const track = element("div");
    track.className = "track";
    track.setAttribute("aria-hidden", "true");
    const bar = element("span");
    bar.className = "bar";
    bar.style.width = `${100 * measurement.fraction}%`;
    track.append(bar);
    line.append(label, track);
    compare.append(line);
  }
  const math = element("p", data.math);
  math.className = "calculation";
  result.replaceChildren(compare, math);
}

function showCheckWhenReady() {
  $("independent").hidden = experiments.some(item => record.predictions[item.id] === undefined);
}

function experimentForm(item, index) {
  const form = element("form");
  form.id = item.id;
  const fieldset = element("fieldset");
  const prompt = element("p", item.prompt);
  prompt.className = "question";
  const result = element("section");
  result.className = "result";
  const initial = record.predictions[item.id];
  result.hidden = true;
  const button = element("button", item.reveal);
  button.type = "submit";
  fieldset.append(element("legend", `${index + 1}. ${item.title}`), element("p", item.setup),
    prompt, ...renderOptions(item, initial, false), button, result);
  form.append(fieldset);

  function reveal(answer, focus) {
    for (const input of fieldset.querySelectorAll("input[type=radio]")) input.disabled = true;
    button.hidden = true;
    const title = element("h3", answer === item.correct ? "Your prediction was right." : `You predicted: ${item.choices[answer]}`);
    title.tabIndex = -1;
    const comparison = element("div");
    result.append(title, comparison, element("p", item.why));
    if (item.control) {
      const {label, min, max, start, unit = ""} = item.control;
      const control = element("div");
      control.className = "control";
      const slider = element("input");
      slider.type = "range";
      slider.id = `${item.id}-slider`;
      slider.min = min;
      slider.max = max;
      slider.value = record.sliders[item.id] ?? start;
      const caption = element("label", label);
      caption.htmlFor = slider.id;
      const value = element("output");
      value.htmlFor = slider.id;
      value.className = "session-info";
      function refresh() {
        value.textContent = slider.value + unit;
        slider.setAttribute("aria-valuetext", value.textContent);
        paintComparison(comparison, item.run(Number(slider.value)));
      }
      slider.addEventListener("input", () => {
        record.sliders[item.id] = Number(slider.value);
        refresh();
        save();
      });
      control.append(caption, slider, value);
      result.append(control);
      refresh();
    } else {
      paintComparison(comparison, item.run());
    }
    const reflection = element("p");
    reflection.append(element("strong", "Think it through. "), document.createTextNode(item.reflect));
    result.append(reflection);
    result.hidden = false;
    if (focus) title.focus();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (record.predictions[item.id] !== undefined) return;
    const answer = Number(new FormData(form).get(item.id));
    record.predictions[item.id] = answer;
    save();
    reveal(answer, true);
    showCheckWhenReady();
  });
  if (initial !== undefined) reveal(initial, false);
  return form;
}

function checkResults() {
  return check.map(item => ({
    id: item.id, skill: item.skill, answer: record.answers[item.id],
    correct: record.answers[item.id] === item.correct
  }));
}

function showCheckFeedback(focus) {
  $("check-form").hidden = true;
  const results = checkResults();
  const section = $("check-feedback");
  const total = results.filter(item => item.correct).length;
  const title = element("h3", `${total} of ${check.length} correct on the fresh check`);
  title.id = "feedback-title";
  title.tabIndex = -1;
  const cards = check.map((item, i) => {
    const result = results[i];
    const card = element("article");
    card.className = `feedback-row${result.correct ? "" : " missed"}`;
    card.append(element("strong", item.prompt),
      element("p", `You chose ${item.choices[result.answer]}. ${result.correct ? "Correct." : `The answer is ${item.choices[item.correct]}.`}`),
      element("p", item.why));
    if (!result.correct) {
      const example = experiments.find(experiment => experiment.skill === item.skill);
      const link = element("a", `Revisit “${example.title}”`);
      link.href = `#${example.id}`;
      card.append(link);
    }
    return card;
  });
  section.replaceChildren(title, ...cards);
  section.hidden = false;
  $("handoff").hidden = false;
  if (focus) title.focus();
}

$("experiments").append(...experiments.map(experimentForm));
showCheckWhenReady();
$("check-items").append(...check.map((item, index) => {
  const fieldset = element("fieldset");
  fieldset.append(element("legend", `Question ${index + 1}`), element("p", item.prompt),
    ...renderOptions(item, record.answers[item.id], false));
  return fieldset;
}));
$("check-form").addEventListener("change", event => {
  record.answers[event.target.name] = Number(event.target.value);
  save();
});
$("check-form").addEventListener("submit", event => {
  event.preventDefault();
  if (record.checkedAt) return;
  record.answers = Object.fromEntries([...new FormData(event.currentTarget)].map(([id, value]) => [id, Number(value)]));
  record.checkedAt = new Date().toISOString();
  save();
  showCheckFeedback(true);
});
$("reflection").value = record.reflection;
$("reflection").addEventListener("input", event => {
  record.reflection = event.target.value;
  save();
});
$("download").addEventListener("click", () => {
  const report = {
    version: 1, lesson: "averages-weights-percentages", checkedAt: record.checkedAt,
    predictions: experiments.map(item => ({
      id: item.id, skill: item.skill, answer: record.predictions[item.id],
      correct: record.predictions[item.id] === item.correct
    })),
    independentCheck: checkResults(),
    reflection: record.reflection.trim()
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], {type: "application/json"}));
  const link = element("a");
  link.href = url;
  link.download = "aleph-ml-averages-review.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
if (record.checkedAt) showCheckFeedback(false);
