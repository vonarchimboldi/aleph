import {tutorLink} from "./model.mjs";
import {mockRequest,syncSavedMocks} from "./capture.mjs";
import {feedbackReady} from "./feedback.mjs?v=3";
import {officialPractice} from "./remedial.mjs";
import {mentorReceiptsPanel} from './mentor-receipts.mjs?v=2';
import {errorAnalysis} from './error-analysis.mjs';
import {loadMockTests, mockLearners, releaseKinds, released} from "./catalog.mjs";
import {gateReflectionLink, logLink, mockProgressLearner, mockStorageKeys, readMockProgress, repairPlan} from "./hub-state.mjs";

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
  if (plan.priorities.length) section.append(element("p","On Repair Day 2, work on the first two priorities. On Day 3, do the third if there is one, then redo the missed questions without notes."));
  else if (!plan.unclassified) section.append(element("p","This attempt has no diagnosed losses on covered topics."));
  const priorities = element("ol");
  for (const item of plan.priorities) {
    const row = element("li");
    row.append(element("strong", item.topic), element("div",
      `${item.subject} · ${item.kind} · ${number.format(item.lost)} marks lost`), element("p", practice[item.kind]));
    const questions = element("div", "", "mock-actions");
    questions.append(...item.questions.map(q => link(`Review Q${q}`,log.paper?tutorLink(log.paper,log.id,q):logLink(log.id,q))));
    row.append(questions);
    priorities.append(row);
  }
  if (plan.priorities.length) section.append(priorities);
  if (plan.provisional.length) {
    section.append(element("p","Start with these high-mark losses. Check your original working before choosing a cause."));
    const candidates=element("ul");
    for (const item of plan.provisional) {
      const row=element("li",`${item.subject} · ${item.topic} · ${number.format(item.lost)} marks lost `);
      row.append(link(`Review Q${item.number}`,log.paper?tutorLink(log.paper,log.id,item.number):logLink(log.id,item.number)));
      candidates.append(row);
    }
    section.append(candidates);
  }
  if (plan.retest.length) section.append(element("p", "Day 3 retest · " + plan.retest.map(q => "Q" + q).join(", ")));
  if (plan.unclassified || plan.notYetCovered) section.append(element("p",
    `${plan.unclassified} missed questions still need a coverage or cause label. ${plan.notYetCovered} are on topics you’ve marked as not yet covered.`));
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
    const {gate, gateLog, gateSubmitted} = progress;
    const upload=gateReflectionLink+"&paper="+encodeURIComponent(mock.id)+"&sheet=1";
    actions.append(link("Upload whole answer sheet",upload));
    if(gateSubmitted||gateLog?.sheetSynced) actions.append(link("Start diagnostic tutor",tutorLink(mock.id,gateSubmitted?gate.id:gateLog.id)));
    if(gateSubmitted) after.append(element("p",gate?.answersSynced
      ?"Submission saved in Aleph.":"Submission saved on this browser. Sync is pending."));
    paperLabel = gateSubmitted ? "Open sitting receipt" : gate?.started ? "Resume timed mock" : "Open timed mock";
    if (gateLog) {
      actions.append(link(gateLog.snapshot ? "Open solutions and review" : "Open whole-mock reflection", gateLog.snapshot?logLink(gateLog.id):upload));
      if (gateLog.snapshot) actions.append(link("Open remedial material", "/mock-prep/remedial.html?mock="+encodeURIComponent(gateLog.id)));
      else after.append(element("p", "You can attach the whole answer sheet before reviewing your missed answers."));
    } else if (gateSubmitted) {
      actions.append(link("Open whole-mock reflection",upload));
    } else {
      after.append(element("p", "After submitting, use the diagnostic tutor to reconstruct your missed answers."));
    }
  }
  actions.prepend(link(paperLabel, mock.paper.href, "small-btn mock-primary-link"));
  for (const [kind, label] of Object.entries(releaseKinds)) {
    const release = mock.releases?.[kind];
    if (released(release)) actions.append(link(label, release.href));
  }
  card.append(actions, after);
  return card;
}

function remedialSection(entries, progress, learner) {
  const section=element("section","","panel mock-repair");
  const title=element("h4","Remedial material from mocks");
  title.id="mock-remedial";
  title.tabIndex=-1;
  section.append(title);
  if(learner===mockProgressLearner||learner==="user-reviewer") {
    const mentor=learner==="user-reviewer"?"?mentor=1":"";
    const actions=element("div","","mock-actions");
    actions.append(link("Open remedial practice","/mock-prep/remedial.html"+mentor),
      link("Open GATE DA preparedness","/mock-prep/preparedness.html"+mentor),
      link("Open score forecast","/mock-prep/forecast.html"+mentor),
      link("Mock 3 priority repairs","/mock-prep/targeted-repair.html"+mentor));
    section.append(element("p","Get targeted repairs from your synced mocks and record your practice and retest results."),actions);
  }
  if (learner===mockProgressLearner) {
    for (const mock of entries) {
      const {gateLog,gateSubmitted}=progress.papers?.[mock.id] ?? {};
      const row=element("div");
      row.append(element("h5",mock.title));
      const plan=repairPlan(gateLog);
      if (plan) row.append(renderRepair(gateLog,plan));
      else {
        row.append(element("p",gateLog?.snapshot
          ? "Open your locked reflection to generate your scorecard and first repairs."
          : "Finish your reflection in the browser where you took the mock, or import the review bundle if you switched browsers."));
      }
      const actions=element("div","","mock-actions");
      if (gateLog) {
        actions.append(link(gateLog.snapshot?"Open review":"Finish reflection",logLink(gateLog.id)));
        if (gateLog.snapshot) actions.append(link(feedbackReady(localStorage,gateLog.id)
          ?"Open saved feedback":"Open answer sheet",logLink(gateLog.id)+"&feedback=1"));
      }
      else if (gateSubmitted) actions.append(link("Start diagnostic tutor",tutorLink(mock.id,gate.id)));
      else actions.append(link("Import review bundle",gateReflectionLink+"&external=1"));
      row.append(actions);
      section.append(row);
    }
  }
  section.append(element("h5","Past-paper practice by subject"),
    element("p","Pick the exercise closest to your missed skill. Solve it without notes, check the official key, and write one sentence about the first step that went wrong."));
  const missedSubjects=new Set();
  for (const log of progress.logs ?? []) {
    const plan=repairPlan(log);
    for (const item of [...(plan?.priorities ?? []),...(plan?.provisional ?? [])]) missedSubjects.add(item.subject);
  }
  const packs=[...officialPractice].sort((a,b)=>Number(missedSubjects.has(b.subject))-Number(missedSubjects.has(a.subject)));
  for (const pack of packs) {
    const details=element("details");
    details.append(element("summary",`${pack.subject} · ${pack.focus}`),element("p",pack.task));
    const actions=element("div","","mock-actions");
    const path=`/gate-da-papers/gate-da-${pack.year}`;
    actions.append(link(`GATE DA ${pack.year} · ${pack.questions.map(q=>"Q"+q).join(", ")}`,path+"-question-paper.pdf"),
      link("Official answer key",path+"-answer-key.pdf"));
    details.append(actions);
    section.append(details);
  }
  return section;
}

export function createMockTests(root) {
  let learner = null, request = null, epoch = 0;
  const sharedScores = new Map();
  let analysis;
  function refreshAnalysis(){
    if(learner==="user-reviewer") void analysis?.refresh();
  }
  async function open(target) {
    const token = ++epoch;
    root.replaceChildren();
    if (!mockLearners.includes(learner)) return;
    let entries;
    if (!request) {
      const loading = element("p", "Loading mock tests…");
      loading.setAttribute("role", "status");
      root.append(loading);
    }
    try {
      request ??= loadMockTests().finally(() => {request = null;});
      entries = await request;
    } catch {
      if (token === epoch) root.textContent = "Mock Tests could not load. Reopen this tab to try again.";
      return;
    }
    if (token !== epoch) return;
    root.replaceChildren();
    const progress = learner === mockProgressLearner ? readMockProgress(localStorage) : {};
    if(learner===mockProgressLearner) {
      const connection=element("section","","panel");
      const label=element("p","Checking score sync…");
      connection.append(label,link("Manage mock score sync","/mock-prep/connect.html"));
      root.append(connection);
      mockRequest("browser-status").then(({connected})=>{
        label.textContent=connected?"This browser syncs completed mocks with Aleph automatically.":
          "Connect this browser once to save future mock submissions in Aleph.";
      }).catch(()=>{label.textContent="Aleph could not check score sync. You can still open a mock.";});
      if(Object.values(progress.papers).some(paper=>paper.gateSubmitted&&!paper.gate?.answersSynced)) void syncSavedMocks();
    }
    const mentor=learner==="user-reviewer";
    if(learner===mockProgressLearner||mentor){
      analysis=errorAnalysis(entries,mentor,target==="errors");
      root.prepend(analysis.panel);
    }
    root.append(...entries.map(mock => mockCard(mock, progress.papers?.[mock.id] ?? {})));
    root.append(remedialSection(entries,progress,learner));
    if (learner === "user-reviewer") {
      const gates=entries.filter(mock=>mock.flow==="gate-log");
      for(const mock of gates){
        if (!sharedScores.has(mock.id)) sharedScores.set(mock.id,mentorReceiptsPanel(mock.id,mock.title,refreshAnalysis));
        const panel=sharedScores.get(mock.id);
        if(mock===gates[0]){
          const title=panel.querySelector("h4");
          title.id="mock-access";
          title.tabIndex=-1;
        }
        root.append(panel);
      }
    }
    const archive = element("section", "", "panel");
    archive.append(element("h4", "Mock history"));
    const actions = element("div", "", "mock-actions");
    if (progress.logs?.length) actions.append(link("Open mock review history", gateReflectionLink));
    if (learner === mockProgressLearner || learner === "user-reviewer") {
      actions.append(link("Import completed mock or review bundle", gateReflectionLink + "&external=1"));
    }
    archive.append(actions);
    const currentLogs = new Set(Object.values(progress.papers ?? {}).map(paper=>paper.gateLog?.id));
    const otherLogs = progress.logs?.filter(log => !currentLogs.has(log.id)) ?? [];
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
  window.addEventListener("aleph-mock-captured",refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", event => {
    if (!event.key || mockStorageKeys.includes(event.key)) refresh();
  });
  return {open, setLearner(next) {
    if (learner !== next) {
      epoch++;
      sharedScores.clear();
      analysis=null;
    }
    learner = next;
  }};
}
