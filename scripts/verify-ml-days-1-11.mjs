import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {core, topics, fromSavedIds, reviewQuestions} from '../review-round2/ml-checks/days-1-11-bank.mjs';
import {core as previous} from '../review-round2/ml-checks/days-1-10-bank.mjs';

function verifyQuestion(q) {
  assert(q.prompt && q.why && q.repair && q.repairAnswer);
  assert(topics[q.topic]);
  assert.equal(new Set(q.choices).size,3);
  assert(q.choices[q.answer]);
  assert.equal(q.choiceFeedback.length,3);
  q.choiceFeedback.forEach((reason,i)=>assert.equal(Boolean(reason),i!==q.answer,q.id));
}

assert.equal(core.length,15);
assert.equal(new Set(core.map(q=>q.id)).size,15);
assert.deepEqual(Object.keys(topics).map(topic=>core.filter(q=>q.topic===topic).length),[1,1,2,2,1,1,1,1,1,4]);
core.forEach(verifyQuestion);

const choice=id=>{
  const q=core.find(q=>q.id===id);
  return q.choices[q.answer];
};
assert.match(choice('forecast-two-denominators'),new RegExp((100*14/110).toFixed(1)));
assert.match(choice('accuracy-vs-positive-detection'),new RegExp((16/(16+12+2)).toFixed(2)));
assert(2*5+13<4*5+4);
assert.match(choice('cutoff-changes-cost-not-ranking'),/^A is cheaper/);
assert.equal(choice('perceptron-one-negative-update'),String(2-(1**2+2**2)-1).replace('-','−')+'.');
assert.match(choice('odds-change-before-threshold'),new RegExp((3*(.25/.75)/(1+3*(.25/.75))).toFixed(2)));
assert(6/8*2*(2/6)*(4/6)<2*(3/4)*(1/4));
assert.match(choice('split-gini-before-depth'),/^B,/);
assert.match(choice('ridge-and-lasso-duplicate-features'),/^Ridge only/);
assert.match(choice('regularization-select-loss'),/^λ = 0\.1/);

const prior={completedAt:'2026-12-20T19:00:00Z',questionIds:previous.map(q=>q.id),
  answers:Object.fromEntries(previous.map(q=>[q.id,q.answer])),unsure:{}};
assert.deepEqual(reviewQuestions(null),core);
assert.deepEqual(reviewQuestions(prior),core);
assert.deepEqual(reviewQuestions({...prior,completedAt:null}),core);
assert.equal(fromSavedIds(core.map(q=>q.id).reverse()),null);
const allIds=new Set(core.map(q=>q.id));
for(const topic of new Set(previous.map(q=>q.topic))) {
  const source=previous.find(q=>q.topic===topic);
  const changed=reviewQuestions({...prior,unsure:{[source.id]:true}});
  const alternate=changed.filter((q,i)=>q!==core[i]);
  assert.equal(alternate.length,1,topic);
  assert.equal(alternate[0].topic,topic);
  assert(!allIds.has(alternate[0].id));
  allIds.add(alternate[0].id);
  verifyQuestion(alternate[0]);
  assert.deepEqual(fromSavedIds(changed.map(q=>q.id)),changed);
  assert.deepEqual(changed.filter(q=>q.topic==='regularization'),core.filter(q=>q.topic==='regularization'));
}
assert.equal(allIds.size,24);
const [fit,metrics]=['fit','metrics'].map(topic=>previous.find(q=>q.topic===topic));
const wrongAndUnsure=reviewQuestions({...prior,answers:{...prior.answers,[metrics.id]:(metrics.answer+1)%3},unsure:{[fit.id]:true}});
assert(wrongAndUnsure.some(q=>q.id==='threshold-from-costs'));

for(const path of ['../index.html','../reports/index.html','../review-round2/ml-checks/index.html']) {
  assert((await readFile(new URL(path,import.meta.url),'utf8')).includes('days-1-11.html'));
}
console.log('Verified 15 core items, numerical answers, all nine adaptation paths, and three review listings.');
