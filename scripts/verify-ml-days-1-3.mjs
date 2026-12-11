import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {durationMs, gradeAttempt, questions, reviewFocus, topics} from "../review-round2/ml-checks/days-1-3-bank.mjs";

assert.equal(durationMs, 25 * 60 * 1000);
assert.equal(questions.length, 15);
assert.equal(new Set(questions.map(question => question.id)).size, 15);
assert.deepEqual(Object.keys(topics).map(topic => questions.filter(q => q.topic === topic).length), [3, 5, 7]);
assert.deepEqual(["MCQ", "MSQ", "NAT"].map(type => questions.filter(q => q.type === type).length), [8, 4, 3]);

// Solve the numerical questions from the observations, using formulas independent of the answer keys.
const foldErrors = questions.find(q => q.id === "cv-pool").table.rows
  .flatMap(([, values]) => values.split(", ").map(Number));
const mean = foldErrors.reduce((sum, error) => sum + error, 0) / foldErrors.length;
const [tp, fp, fn] = [18, 8, 6];
const precision = tp / (tp + fp);
const recall = tp / (tp + fn);
const f1 = (2 / (1 / precision + 1 / recall)).toFixed(2);
const positive = [0.9, 0.5];
const negative = [0.8, 0.5, 0.2];
const wins = positive.flatMap(p => negative.map(n => p > n ? 1 : p === n ? 0.5 : 0));
const auc = wins.reduce((sum, win) => sum + win, 0) / wins.length;
const ml = {
  "fit-pattern": ["B"], "fit-choose": ["C"], "fit-knn": ["A", "C"],
  "cv-loo": ["D"], "cv-single": ["A"], "cv-refit": ["A", "C"], "cv-pool": String(mean),
  "cv-group": ["B"], "metric-denominators": ["A", "C", "D"], "metric-rare": ["C"],
  "metric-f1": f1, "metric-roc-step": ["D"], "metric-auc": String(auc),
  "metric-budget": ["C"], "metric-cost": ["A", "B"]
};
for (const result of gradeAttempt(ml, {})) assert(result.correct, result.id);

const partial = gradeAttempt({
  ...ml, "fit-pattern": ["D"], "cv-refit": ["A"], "metric-f1": undefined
}, {"metric-auc": true, "cv-refit": true});
assert.equal(partial.find(result => result.id === "fit-pattern").thirds, -1);
assert.equal(partial.find(result => result.id === "cv-refit").thirds, 0);
assert.equal(partial.find(result => result.id === "metric-f1").skipped, true);
assert.equal(partial.find(result => result.id === "metric-auc").unsure, true);
assert.deepEqual(reviewFocus(partial).map(result => result.id), ["cv-refit", "metric-f1", "fit-pattern"]);
assert.deepEqual(reviewFocus(gradeAttempt(ml, {"metric-auc": true})).map(result => result.id), ["metric-auc"]);

const [tracker, previous] = await Promise.all([
  readFile(new URL("../material-tracker.mjs", import.meta.url), "utf8"),
  readFile(new URL("../review-round2/ml-checks/index.html", import.meta.url), "utf8")
]);
assert(tracker.includes('href="/review-round2/ml-checks/days-1-3.html"'));
assert(previous.includes('href="days-1-3.html"'));
console.log("Verified 15 ML mini-mock answers, numerical calculations, scoring, review priorities, and entry links.");
