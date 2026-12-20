import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {core,topics,fromSavedIds,reviewQuestions} from '../review-round2/ml-checks/days-1-10-bank.mjs';
import {core as previous} from '../review-round2/ml-checks/days-1-9-bank.mjs';
import {impurity} from '../review-round2/ml-checks/tree-lab/model.mjs';
import {meanVarianceRatio} from '../review-round2/ml-checks/forest-lab/model.mjs';

const near=(actual,expected)=>assert(Math.abs(actual-expected)<1e-12);
const answer=id=>{
  const q=core.find(q=>q.id===id);
  return q.choices[q.answer];
};
function checkQuestion(q) {
  assert(q.prompt&&q.why&&q.repair&&q.repairAnswer);
  assert.equal(new Set(q.choices).size,3);
  assert(q.choices[q.answer]);
  assert.equal(q.choiceFeedback.length,3);
  q.choiceFeedback.forEach((reason,i)=>assert.equal(Boolean(reason),i!==q.answer,q.id));
}
assert.equal(core.length,15);
assert.equal(new Set(core.map(q=>q.id)).size,15);
assert.deepEqual(Object.keys(topics).map(topic=>core.filter(q=>q.topic===topic).length),[1,1,1,1,1,1,1,2,6]);
core.forEach(checkQuestion);
const [tp,fp,actualPositives]=[18,6,30];
near(tp/actualPositives,.6);
assert(tp/(tp+fp)>tp/(tp+2*fp));
near(.25*.3+.75*.1,.15);
near(1/(1+Math.exp(-Math.log(2))),2/3);
const gini=(2*impurity(2,2)+6*impurity(3,6))/8;
near(gini,.375);
near(impurity(5,8)-gini,.09375);
assert.match(answer('child-gini-needs-drawn-counts'),/0\.375/);
const draws=[...'BBADFB'],left=new Set('ABC');
assert.equal(draws.filter(row=>left.has(row)).length,4);
assert.deepEqual([...'ABCDEF'].filter(row=>!draws.includes(row)),['C','E']);
assert.match(answer('same-row-gets-three-draws'),/Left 4 and right 2/);
const scores=[.92,.48,.46];
near(scores.reduce((sum,n)=>sum+n,0)/3,.62);
assert.equal(scores.filter(x=>x>.5).length,1);
near(meanVarianceRatio(7,.3),.4);
assert.match(answer('variance-floor-seven-trees'),/0\.40 now, approaching 0\.30/);

const prior={completedAt:'2026-12-19T19:00:00Z',questionIds:previous.map(q=>q.id),
  answers:Object.fromEntries(previous.map(q=>[q.id,q.answer])),unsure:{}};
assert.deepEqual(reviewQuestions(null),core);
assert.deepEqual(reviewQuestions(prior),core);
const changedIds=new Set();
for(const topic of new Set(previous.map(q=>q.topic))) {
  const source=previous.find(q=>q.topic===topic);
  const changed=reviewQuestions({...prior,unsure:{[source.id]:true}});
  const alternate=changed.filter((q,i)=>q!==core[i]);
  assert.equal(alternate.length,1);
  assert.equal(alternate[0].topic,topic);
  changedIds.add(alternate[0].id);
  checkQuestion(alternate[0]);
  assert.deepEqual(fromSavedIds(changed.map(q=>q.id)),changed);
  assert.deepEqual(changed.slice(-6),core.slice(-6));
}
assert.equal(changedIds.size,8);
assert.equal(fromSavedIds(core.map(q=>q.id).reverse()),null);
for(const path of ['../index.html','../review-round2/ml-checks/index.html']) {
  assert((await readFile(new URL(path,import.meta.url),'utf8')).includes('days-1-10.html'));
}
console.log('Verified 15 review items, tree and ensemble calculations, and all eight Day 9 adaptation paths.');
