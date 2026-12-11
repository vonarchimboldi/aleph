import {kinds, readBackup, storageKey, validateMark} from "./model.mjs";
import {publishedMocks, mockTabLink} from "./catalog.mjs";

const gateAttemptKey = "aleph.mock-sitting.gate-da-mock-01";
export const mockProgressLearner = "user-priyanka";
export const mockStorageKeys = [gateAttemptKey, storageKey];
export const gateReflectionLink = "/mock-prep/index.html?v=3";
export const isGateLogAssignment = assignment => assignment.materialId === "gate-da-mock-01-pre-solution-log" ||
  ["/mock-prep/index.html", "/mock-prep/"].includes((assignment.href ?? "").split(/[?#]/)[0]);
export const logLink = (mockId, number) => gateReflectionLink + "&mock=" + encodeURIComponent(mockId) +
  (number ? "&question=" + number : "");

export function repairPlan(log) {
  if (!log?.snapshot || !log.rows.every(row => Object.hasOwn(log.marked, row.number))) return null;
  const topics = new Map();
  const retest = [];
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
  return {priorities, retest, unclassified, notYetCovered};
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
  const gate = read(gateAttemptKey, attempt => {
    if (!attempt || !/^[a-zA-Z0-9-]{1,80}$/.test(attempt.id ?? "") || !Number.isFinite(attempt.started) ||
        !Number.isInteger(attempt.number) || attempt.number < 1 || attempt.number > 65 ||
        !attempt.answers || !attempt.flags || !attempt.times) throw new Error("Invalid timed mock data.");
    return attempt;
  });
  const gateSubmitted = Boolean(gate && Number.isFinite(gate.finished) && gate.finished >= gate.started);
  const gateLog = gateSubmitted ? logs.find(log => log.id === gate.id && log.paper === "gate-da-mock-01") :
    !gate ? [...logs].reverse().find(log => log.paper === "gate-da-mock-01") : null;
  return {logs, gate, gateLog, gateSubmitted, storageUnavailable};
}

export function gateLogAvailable(storage) {
  const {gateSubmitted, gateLog} = readMockProgress(storage);
  return gateSubmitted || Boolean(gateLog);
}

export function mockAttemptNotices(learner, storage, now = Date.now()) {
  if (learner !== mockProgressLearner) return [];
  const {gate, gateLog, gateSubmitted, logs} = readMockProgress(storage);
  const notices = [];
  function add(mockId, title, attemptId, kind, date, label, description) {
    if (!Number.isFinite(Date.parse(date))) return;
    notices.push({id: `local-${mockId}-${attemptId}-${kind}`,version: "1",generatedAt: date,
      title: `${label} · ${title}`,description, type: "mock-attempt",href: mockTabLink(mockId)});
  }
  function reviewNotices(mockId, title, log) {
    const plan = repairPlan(log);
    const frozen = log.snapshot?.savedAt;
    if (log.paper && frozen && !plan) {
      add(mockId,title,log.id,"solutions",frozen,"Solutions ready","Your reflection is locked. Open the answer key and score the attempt.");
    }
    if (plan) {
      add(mockId,title,log.id,"review",log.scoredAt ?? frozen,"Review ready","See your marks and suggested retest questions.");
    }
    if (plan?.priorities.length) {
      add(mockId,title,log.id,"repair",log.repairReadyAt ?? log.scoredAt ?? frozen,"Remedial plan ready","See up to three repairs ranked by marks lost on covered topics.");
    }
  }
  for (const mock of publishedMocks(now)) {
    if (mock.flow !== "gate-log") continue;
    if (gateLog) reviewNotices(mock.id,mock.title,gateLog);
    if (!gateLog?.snapshot && (gateSubmitted || gateLog)) {
      const at = gateLog?.createdAt ?? new Date(gate.finished).toISOString();
      add(mock.id,mock.title,gateLog?.id ?? gate.id,"reflection",at,"Reflection log ready","Your mock was submitted. Add your reflection before opening the solutions.");
    }
  }
  for (const log of logs) {
    if (log.id !== gateLog?.id) reviewNotices("log-"+log.id,log.title,log);
  }
  return notices;
}
