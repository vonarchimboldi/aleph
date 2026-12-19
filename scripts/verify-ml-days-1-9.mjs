import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {core, fromSavedIds, reviewQuestions, topics} from '../review-round2/ml-checks/days-1-9-bank.mjs';
import {core as previous} from '../review-round2/ml-checks/days-1-8-bank.mjs';
import {impurity} from '../review-round2/ml-checks/tree-lab/model.mjs';

const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-12);
function checkQuestion(q) {
  assert(q.prompt && q.why && q.repair && q.repairAnswer);
  assert.equal(new Set(q.choices).size,3);
  assert(q.choices[q.answer]);
  assert.equal(q.choiceFeedback.length,3);
  q.choiceFeedback.forEach((reason,i) => assert.equal(Boolean(reason),i !== q.answer,q.id));
}
const answer = id => {
  const q = core.find(q => q.id === id);
  return q.choices[q.answer];
};
assert.equal(core.length,15);
assert.equal(new Set(core.map(q=>q.id)).size,15);
assert.deepEqual(Object.keys(topics).map(topic => core.filter(q => q.topic === topic).length),[1,1,2,1,1,1,1,7]);
core.forEach(checkQuestion);
assert.equal(3*2+13,19);
assert.equal(3*5+5,20);
close((4/10+9/90)/2,.25);
close((4+9)/(10+90),.13);
close(4*.9,3.6);
close(6*.1,.6);
assert.equal(3-(1**2+(-2)**2)-1,-3);
close(1/(1+Math.exp(-Math.log(3))),.75);
close(1-.8,.2);

const a = (2*impurity(2,2)+8*impurity(3,8))/10;
const b = (5*impurity(1,5)+5*impurity(4,5))/10;
close(a,.375);
close(b,.32);
assert(b < a);
assert.match(answer('gini-size-matters'),/0\.32 versus 0\.375/);
assert.match(answer('tree-route-and-score'),/0\.75 and predicts negative/);
assert.match(answer('rectangular-positive-region'),/x₁ ≤ 1 and x₂ > 2/);
assert.match(answer('leaf-minimum-excludes-cut'),/^B/);
assert.match(answer('tree-choose-leaf-size'),/Size 6/);
assert.equal(impurity(2,4),impurity(1,2));
assert.match(answer('xor-zero-gain-first-split'),/stays at 0\.5/);
assert.match(answer('cutoff-tree-versus-logistic'),/whole leaf/);
assert(!/bootstrap|bagging|random forests/i.test(JSON.stringify(core)));

const record = {completedAt:'2026-12-17T18:00:00Z',questionIds:previous.map(q=>q.id),
  answers:Object.fromEntries(previous.map(q=>[q.id,q.answer])),unsure:{}};
assert.deepEqual(reviewQuestions(null),core);
assert.deepEqual(reviewQuestions(record),core);
const replacements = new Set();
for (const topic of new Set(previous.map(q=>q.topic))) {
  const prior = previous.find(q=>q.topic===topic);
  const selected = reviewQuestions({...record,unsure:{[prior.id]:true}});
  const changed = selected.filter((q,i)=>q!==core[i]);
  assert.equal(changed.length,1);
  checkQuestion(changed[0]);
  replacements.add(changed[0].id);
  assert.deepEqual(fromSavedIds(selected.map(q=>q.id)),selected);
  assert.deepEqual(selected.slice(-7),core.slice(-7));
}
assert.equal(replacements.size,8);
assert.equal(fromSavedIds(core.map(q=>q.id).reverse()),null);
for (const file of ['../index.html','../review-round2/ml-checks/index.html']) {
  assert((await readFile(new URL(file,import.meta.url),'utf8')).includes('days-1-9.html'));
}
console.log('Verified 15 questions, answer arithmetic, tree coverage, and all eight adaptation paths from Day 8.');
