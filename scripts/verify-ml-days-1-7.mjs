import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {core, fromSavedIds, reviewQuestions, topics} from "../review-round2/ml-checks/days-1-7-bank.mjs";
import {core as day6} from "../review-round2/ml-checks/days-1-6-bank.mjs";
import {meanFit, step, zero, sigmoid, logit, xorRows, xorFeatures} from "../review-round2/ml-checks/logistic-lab/model.mjs";

assert.equal(core.length, 15);
assert.deepEqual(Object.keys(topics).map(topic => core.filter(q => q.topic === topic).length), [1,2,2,3,1,1,5]);
assert.equal(new Set(core.map(q => q.id)).size, core.length);
const answer = id => {
  const q = core.find(item => item.id === id);
  return q.choices[q.answer];
};
function checkQuestion(q) {
  assert(q.prompt && q.why && q.repair && q.repairAnswer);
  assert.equal(new Set(q.choices).size, 3);
  assert.equal(q.choiceFeedback.length, 3);
  assert(q.choices[q.answer]);
  for (const [i, explanation] of q.choiceFeedback.entries()) {
    assert.equal(Boolean(explanation), i !== q.answer, q.id);
  }
}
for (const q of core) checkQuestion(q);

const cost = (fn, fp) => 3 * fn + fp;
assert.deepEqual([cost(3,15),cost(7,4)], [24,25]);
assert.match(answer("cutoff-with-real-cost"), /A,.*24/);
assert.deepEqual([18/(18+6),18/30,Math.round(100*36/(36+6+12))], [.75,.6,67]);
assert.match(answer("family-of-classification-counts"), /75%, 60%, about 67%/);
assert.equal((1+1+1+9)/4, 3);
assert.equal((1+1+1+81)/4, 21);
assert(Math.abs((5/25+3/75)/2 - .12) < 1e-12);
assert.equal((5+3)/(25+75), .08);
assert.match(answer("volume-weighted-depot-errors"), /12%.*8%/);
assert.equal(.9*5, 4.5);
assert.equal(2*(6-5), 2);
assert.equal(4-(2**2+1**2)-1, -2);
assert.match(answer("negative-example-perceptron"), /−2/);

const rows = [{x:[1],y:0},{x:[3],y:1}];
const initial = zero(1);
assert.deepEqual(step(initial, meanFit(rows, initial), .4), {weights:[.2],bias:0});
assert.match(answer("two-row-logistic-gradient"), /w = 0\.2, b = 0/);
assert(-Math.log(.9) < -Math.log(.55));
assert(Math.abs(sigmoid(logit(.25)+Math.log(3))-.5)<1e-12);
assert.match(answer("iris-coefficient-odds"), /0\.50/);
assert(Math.abs(logit(.75)-Math.log(3))<1e-12);
assert.match(answer("logistic-parallel-boundaries"), /ln\(3\).*parallel/);
for (const {x,y} of xorRows) assert.equal(Number(sigmoid(-xorFeatures(x,true)[2]) >= .5), y);

assert.deepEqual(reviewQuestions(null), core);
const previous = {
  completedAt:"2026-12-14T17:00:00Z",
  questionIds:day6.map(q => q.id),
  answers:Object.fromEntries(day6.map(q => [q.id,q.answer])),
  unsure:{}
};
assert.deepEqual(reviewQuestions(previous), core);
for (const topic of Object.keys(topics).filter(topic => topic !== "logistic")) {
  const priorQuestion = day6.find(q => q.topic === topic);
  const answers = {...previous.answers,[priorQuestion.id]:(priorQuestion.answer+1)%priorQuestion.choices.length};
  const tailored = reviewQuestions({...previous,answers});
  const changed = tailored.filter((q,i) => q !== core[i]);
  assert.equal(changed.length, 1);
  assert.equal(changed[0].topic, topic);
  checkQuestion(changed[0]);
  assert.deepEqual(fromSavedIds(tailored.map(q => q.id)), tailored);
  assert.deepEqual(tailored.filter(q => q.topic === "logistic"), core.filter(q => q.topic === "logistic"));
}
assert.equal(fromSavedIds(core.map(q => q.id).reverse()), null);
for (const path of ["../index.html","../review-round2/ml-checks/index.html"]) {
  const page = await readFile(new URL(path,import.meta.url),"utf8");
  assert(page.includes("days-1-7.html"));
}
console.log("Verified 15 questions, answer keys, numerical explanations, and six Day 6 adaptation paths.");
