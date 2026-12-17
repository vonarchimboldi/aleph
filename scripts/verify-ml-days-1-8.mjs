import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {core, fromSavedIds, reviewQuestions, topics} from "../review-round2/ml-checks/days-1-8-bank.mjs";
import {core as day7} from "../review-round2/ml-checks/days-1-7-bank.mjs";
import {fitMarginLine, fitXor, lineGeometry, losses, updateExample, xorRows} from "../review-round2/ml-checks/svm-lab/model.mjs";
import {logit, sigmoid} from "../review-round2/ml-checks/logistic-lab/model.mjs";

const near=(value,expected)=>assert(Math.abs(value-expected)<1e-12);
const answer=id=>{
  const q=core.find(item=>item.id===id);
  return q.choices[q.answer];
};
function checkQuestion(q) {
  assert(q.prompt && q.why && q.repair && q.repairAnswer);
  assert.equal(new Set(q.choices).size,3);
  assert.equal(q.choiceFeedback.length,3);
  assert(q.choices[q.answer]);
  for (const [i,explanation] of q.choiceFeedback.entries()) assert.equal(Boolean(explanation),i!==q.answer,q.id);
}
assert.equal(core.length,15);
assert.equal(new Set(core.map(q=>q.id)).size,15);
assert.deepEqual(Object.keys(topics).map(topic=>core.filter(q=>q.topic===topic).length),[1,1,2,2,1,1,1,6]);
for (const q of core) checkQuestion(q);

assert.deepEqual([15/25,15/20,Math.round(100*30/45)],[.60,.75,67]);
assert.match(answer("f1-from-alert-counts"),/60%, 75%, about 67%/);
assert(6*2+4<3*2+12);
assert.match(answer("auc-versus-operating-cost"),/^B is cheaper/);
assert(8/3<4 && 64/3>16);
near((6/20+4/80)/2,.175);
assert.equal((6+4)/(20+80),.1);
near(sigmoid(logit(.6)-Math.log(3)),1/3);
assert.equal(-4+(1**2+2**2)+1,2);

const points=[{x:-5,y:-1},{x:-2,y:-1},{x:4,y:1},{x:9,y:1}];
assert.deepEqual(lineGeometry(points,fitMarginLine(points)),{boundary:1,margin:3});
assert.match(answer("max-margin-midpoint"),/Threshold 1, distance 3/);
assert.equal((4*2-5)/Math.hypot(3,4),.6);
assert.deepEqual([losses(.3)[0],losses(.3)[2]],[0,.7]);
const before={x:.6,y:1,w:1,b:0,rate:.2,lambda:.5};
near(updateExample(before).svm.w,1.02);
near(updateExample(before).svm.b,.2);
near(updateExample({...before,x:2}).svm.w,.9);
assert.match(answer("svm-hinge-weight-step"),/w = 1\.02, b = 0\.20/);
for (const row of xorRows) assert.equal(Math.sign(fitXor("quadratic").score(row.x)),row.y);
near(fitXor("quadratic").score([-.4,.6]),.24);

const record={
  completedAt:"2026-12-16T18:00:00Z",questionIds:day7.map(q=>q.id),
  answers:Object.fromEntries(day7.map(q=>[q.id,q.answer])),unsure:{}
};
assert.deepEqual(reviewQuestions(null),core);
assert.deepEqual(reviewQuestions(record),core);
for (const topic of Object.keys(topics).filter(topic=>topic!=="svm")) {
  const prior=day7.find(q=>q.topic===topic);
  const tailored=reviewQuestions({...record,unsure:{[prior.id]:true}});
  const changed=tailored.filter((q,i)=>q!==core[i]);
  assert.equal(changed.length,1);
  assert.equal(changed[0].topic,topic);
  checkQuestion(changed[0]);
  assert.deepEqual(fromSavedIds(tailored.map(q=>q.id)),tailored);
  assert.deepEqual(tailored.filter(q=>q.topic==="svm"),core.filter(q=>q.topic==="svm"));
}
assert.equal(fromSavedIds(core.map(q=>q.id).reverse()),null);
const home=await readFile(new URL("../index.html",import.meta.url),"utf8");
assert(home.includes("days-1-8.html"));
console.log("Verified 15 questions, SVM calculations and predictions, and all seven Day 7 adaptation paths.");
