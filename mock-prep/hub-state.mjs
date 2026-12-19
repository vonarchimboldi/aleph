import {feedbackNoticeKey,feedbackReady} from "./feedback.mjs";
import {kinds, readBackup, storageKey, timedMocks, tutorLink, validateMark} from "./model.mjs";
import {mockTabLink} from "./catalog.mjs";

const attemptKey = id => "aleph.mock-sitting." + id;
const firstMock = "gate-da-mock-01";
export const mockProgressLearner = "user-priyanka";
export const mockStorageKeys = [...Object.keys(timedMocks).map(attemptKey), storageKey, feedbackNoticeKey];
export const gateReflectionLink = "/mock-prep/index.html?v=8";
export const isGateLogAssignment = assignment => Object.keys(timedMocks).some(id => assignment.materialId === id+"-pre-solution-log") ||
  ["/mock-prep/index.html", "/mock-prep/"].includes((assignment.href ?? "").split(/[?#]/)[0]);
export const logLink = (mockId, number) => gateReflectionLink + "&mock=" + encodeURIComponent(mockId) +
  (number ? "&question=" + number : "");

export function repairPlan(log) {
  if (!log?.snapshot || !log.rows.every(row => Object.hasOwn(log.marked, row.number))) return null;
  const topics = new Map();
  const retest = [];
  const toReview = [];
  let unclassified = 0;
  let notYetCovered = 0;
  for (const row of log.rows) {
    const mark = log.marked[row.number];
    if (mark.status === "void") continue;
    const {possible, earned} = validateMark(row, mark);
    const lost = possible - earned;
    if (lost <= 0) continue;
    if (row.action === "answered") retest.push(row.number);
    if (mark.coverage === "not-yet-covered") {
      notYetCovered++;
      continue;
    }
    if (mark.coverage !== "covered" || mark.kind === "uncertain") {
      if (row.action === "answered") toReview.push({number:row.number,subject:row.subject,topic:row.topic,lost});
      unclassified++;
      continue;
    }
    const key = JSON.stringify([row.subject, row.topic, mark.kind]);
    if (!topics.has(key)) topics.set(key, {
      subject: row.subject, topic: row.topic, kind: kinds[mark.kind], questions: [], lost: 0
    });
    const group = topics.get(key);
    group.lost += lost;
    group.questions.push(row.number);
  }
  const priorities = [...topics.values()].sort((a,b) => b.lost - a.lost || a.questions[0] - b.questions[0]).slice(0, 3);
  const provisional = toReview.sort((a,b)=>b.lost-a.lost || a.number-b.number).slice(0,3);
  return {priorities, retest, unclassified, notYetCovered, provisional};
}

export function readMockProgress(storage) {
  let storageUnavailable = false;
  function read(key, parse = value => value) {
    try {
      const raw = storage.getItem(key);
      return raw ? parse(JSON.parse(raw)) : null;
    } catch {
      storageUnavailable = true;
      return null;
    }
  }
  const logs = read(storageKey, readBackup) ?? [];
  const papers = {};
  for (const id of Object.keys(timedMocks)) {
    const gate = read(attemptKey(id), attempt => {
      if (!attempt || !/^[a-zA-Z0-9-]{1,80}$/.test(attempt.id ?? "") || !Number.isFinite(attempt.started) ||
          !Number.isInteger(attempt.number) || attempt.number < 1 || attempt.number > 65 ||
          !attempt.answers || !attempt.flags || !attempt.times) throw new Error("Invalid timed mock data.");
      return attempt;
    });
    const gateSubmitted = Boolean(gate && Number.isFinite(gate.finished) && gate.finished >= gate.started);
    const gateLog = gateSubmitted ? logs.find(log => log.id === gate.id && log.paper === id) :
      !gate ? [...logs].reverse().find(log => log.paper === id) : null;
    papers[id] = {gate, gateLog, gateSubmitted};
  }
  return {logs, papers, ...papers[firstMock], storageUnavailable};
}
export function gateLogAvailable(storage, id=firstMock) {
  const {gateSubmitted, gateLog} = readMockProgress(storage).papers[id];
  return gateSubmitted || Boolean(gateLog);
}

export function mockAttemptNotices(learner, storage) {
  if (learner !== mockProgressLearner) return [];
  const {papers, logs} = readMockProgress(storage);
  const notices = [];
  function add(mockId, title, attemptId, kind, date, label, description, href=mockTabLink(kind==="repair"?"remedial":mockId)) {
    if (!Number.isFinite(Date.parse(date))) return;
    notices.push({id: `local-${mockId}-${attemptId}-${kind}`,version: kind==="ai-feedback"?date:"1",generatedAt: date,
      title: `${label} · ${title}`,description, type: "mock-attempt",href});
  }
  function reviewNotices(mockId, title, log) {
    const plan = repairPlan(log);
    const frozen = log.snapshot?.savedAt;
    if (log.paper && frozen && !plan) {
      add(mockId,title,log.id,"diagnostic",frozen,"Diagnostic ready","Reconstruct your missed answers with the tutor.",tutorLink(log.paper,log.id));
    }
    if (plan) {
      add(mockId,title,log.id,"review",log.scoredAt ?? frozen,"Review ready","See your marks and suggested retest questions.");
    }
    if (plan?.priorities.length) {
      add(mockId,title,log.id,"repair",log.repairReadyAt ?? log.scoredAt ?? frozen,"Remedial plan ready","See up to three repairs ranked by marks lost on covered topics.");
    }
    const generated=feedbackReady(storage,log.id);
    if(generated) add(mockId,title,log.id,"ai-feedback",generated,"Remedial practice updated",
      "Open the repairs and retest based on your answer sheet.",
      log.paper?"/mock-prep/remedial.html?mock="+encodeURIComponent(log.id):logLink(log.id)+"&feedback=1");
  }
  const shown = new Set();
  for (const [id,{gate, gateLog, gateSubmitted}] of Object.entries(papers)) {
    const {title} = timedMocks[id];
    if (gateLog) {
      shown.add(gateLog.id);
      reviewNotices(id,title,gateLog);
    }
    if (!gateLog?.snapshot && (gateSubmitted || gateLog)) {
      const at = gateLog?.createdAt ?? new Date(gate.finished).toISOString();
      if(gateSubmitted) add(id,title,gate.id,"diagnostic",at,"Diagnostic ready",
        "Your mock was submitted. Reconstruct your answers before opening the worked solutions.",tutorLink(id,gate.id));
      else add(id,title,gateLog.id,"reflection",at,"Answer sheet ready","Confirm the original answers to open the diagnostic tutor.");
    }
  }
  for (const log of logs) {
    if (!shown.has(log.id)) reviewNotices("log-"+log.id,log.title,log);
  }
  return notices;
}
