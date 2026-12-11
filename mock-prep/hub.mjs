import {mockLearners, publishedMocks, releaseKinds, released} from "./catalog.mjs";
import {logLink, mockProgressLearner, mockStorageKeys, readMockProgress, repairPlan} from "./hub-state.mjs";

const number = new Intl.NumberFormat("en", {maximumFractionDigits: 2});
const practice = {
  "Knowledge gap": "Recall the rule from memory, check it, then solve two past-paper questions on this topic.",
  "Execution slip": "Redo the missed question and two similar past-paper questions under time. Write down the check that catches this slip.",
  "Attempt or timing decision": "Write one rule for when to attempt, skip, or return to a question. Try it on a timed past-paper question."
};

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(title, href, className = "small-btn") {
  const anchor = element("a", title, className);
  anchor.href = href;
  return anchor;
}

function renderRepair(log, plan) {
  const section = element("section", "", "mock-repair");
  section.append(element("h5", "Remedial plan"));
  if (!plan.priorities.length) {
    section.append(element("p", plan.unclassified
      ? "In the review, mark a missed topic as Covered and identify what cost the marks to get a targeted plan."
      : "This attempt has no diagnosed losses on covered topics."));
    return section;
  }
  section.append(element("p","Work on the first two priorities on Repair Day 2. On Day 3, do the third priority if there is one and redo the missed questions without notes."));
  const priorities = element("ol");
  for (const item of plan.priorities) {
    const row = element("li");
    row.append(element("strong", item.topic), element("div",
      `${item.subject} · ${item.kind} · ${number.format(item.lost)} marks lost`), element("p", practice[item.kind]));
    const questions = element("div", "", "mock-actions");
    questions.append(...item.questions.map(q => link(`Review Q${q}`, logLink(log.id, q))));
    row.append(questions);
    priorities.append(row);
  }
  section.append(priorities);
  if (plan.retest.length) section.append(element("p", "Day 3 retest · " + plan.retest.map(q => "Q" + q).join(", ")));
  if (plan.unclassified || plan.notYetCovered) section.append(element("p",
    `${plan.unclassified} missed questions still need a coverage or cause label. ${plan.notYetCovered} are on topics you’ve marked as not yet covered.`));
  const papers = element("div", "", "mock-actions");
  papers.append(...[2024, 2025, 2026].map(year => link(`GATE DA ${year} paper`, `/gate-da-papers/gate-da-${year}-question-paper.pdf`)));
  section.append(papers);
  return section;
}

function mockCard(mock, progress) {
  const card = element("article", "", "panel mock-test-card");
  const title = element("h4", mock.title);
  title.id = "mock-" + mock.id;
  title.tabIndex = -1;
  card.append(element("p", mock.kind, "muted"), title, element("p", mock.details));
  const actions = element("div", "", "mock-actions");
  const after = element("div");
  let paperLabel = "Open paper";
  if (mock.flow === "gate-log") {
    const {gate, gateLog} = progress;
    paperLabel = gate?.finished ? "Open sitting receipt" : gate?.started ? "Resume timed mock" : "Open timed mock";
    if (gateLog) {
      const plan = repairPlan(gateLog);
      actions.append(link(gateLog.snapshot ? "Open solutions and review" : "Fill the reflection log", logLink(gateLog.id)));
      if (plan) after.append(renderRepair(gateLog, plan));
      else if (gateLog.snapshot) after.append(element("p", "Your reflection is locked. Score the attempt in Solutions and review to see results."));
      else after.append(element("p", "Finish and lock your reflection to open the solutions."));
    } else if (gate?.finished) {
      after.append(element("p", "Open your sitting receipt to create the pre-filled reflection log."));
    } else {
      after.append(element("p", "After submitting, record your first attempt in the reflection log to unlock solutions."));
    }
  }
  if (mock.flow === "ml-mini") {
    const {ml} = progress;
    paperLabel = ml?.submittedAt ? "Open solutions and review" : ml?.startedAt ? "Resume ML mini-mock" : "Open ML mini-mock";
    if (!ml?.submittedAt) after.append(element("p", "Worked answers and review prompts appear after you submit."));
  }
  actions.prepend(link(paperLabel, mock.paper.href, "small-btn mock-primary-link"));
  for (const [kind, label] of Object.entries(releaseKinds)) {
    const release = mock.releases?.[kind];
    if (released(release)) actions.append(link(label, release.href));
  }
  card.append(actions, after);
  return card;
}

export function createMockTests(root) {
  let learner = null;
  function open(target) {
    root.replaceChildren();
    if (!mockLearners.includes(learner)) return;
    const progress = learner === mockProgressLearner ? readMockProgress(localStorage) : {};
    root.append(...publishedMocks().map(mock => mockCard(mock, progress)));
    const archive = element("section", "", "panel");
    archive.append(element("h4", "Mock history"));
    const actions = element("div", "", "mock-actions");
    actions.append(link("Open mock review log", "/mock-prep/index.html?v=2"),
      link("Open GATE DA preparedness", "/mock-prep/preparedness.html"));
    archive.append(actions);
    const otherLogs = progress.logs?.filter(log => log.id !== progress.gateLog?.id) ?? [];
    if (otherLogs.length) {
      for (const log of [...otherLogs].reverse()) {
        const row = element("details");
        const label = element("summary", `${log.title} · ${log.date}`);
        label.id = "mock-log-" + log.id;
        row.open = target === "log-" + log.id;
        const actions = element("div", "", "mock-actions");
        actions.append(link(log.snapshot ? "Open review" : "Open reflection log", logLink(log.id)));
        row.append(label, actions);
        const plan = repairPlan(log);
        if (plan) row.append(renderRepair(log, plan));
        archive.append(row);
      }
    }
    if (progress.storageUnavailable) archive.append(element("p", "Aleph could not read all attempts in this browser."));
    root.append(archive, element("p","Progress and personalized reviews come from attempts saved in this browser.","muted"));
    const heading = [...root.querySelectorAll("h4[id],summary[id]")].find(node => node.id === "mock-" + target);
    if (heading) {
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:"nearest"});
    }
  }
  const refresh = () => {
    if (root.closest(".view").classList.contains("active")) {
      const target=location.hash.match(/^#mock-tests\/([a-zA-Z0-9-]+)$/)?.[1];
      open(target);
    }
  };
  window.addEventListener("focus", refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", event => {
    if (!event.key || mockStorageKeys.includes(event.key)) refresh();
  });
  return {open, setLearner(next) {learner = next;}};
}
