import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {core,fromSavedIds,reviewQuestions,topics} from "../review-round2/ml-checks/days-1-6-bank.mjs";
import {core as priorCore} from "../review-round2/ml-checks/days-1-5-bank.mjs";

assert.equal(core.length,15);
assert.deepEqual(Object.keys(topics).map(topic=>core.filter(q=>q.topic===topic).length),[1,2,3,4,1,4]);
assert.equal(new Set(core.map(q=>q.id)).size,15);
for(const q of core) {
  assert.equal(q.choices.length,3);
  assert.equal(new Set(q.choices).size,3);
  assert(q.choices[q.answer]&&q.why&&q.repair&&q.repairAnswer);
  q.choices.forEach((_,i)=>assert.equal(Boolean(q.choiceFeedback[i]),i!==q.answer));
}
const correct=id=>{const q=core.find(question=>question.id===id);return q.choices[q.answer];};

const f1=(tp,fp,positives)=>2*tp/(tp+fp+positives);
assert(11/15>18/36&&11/24<18/24&&f1(11,4,24)<f1(18,18,24));
assert.match(correct("f1-versus-precision"),/recall falls, and F1 falls/);
assert.equal(4*2+14,22);
assert.equal(4*5+5,25);
assert.match(correct("threshold-operating-budget"),/22.*25/);
assert.equal(12/(12+8),12/20);
const mean=rows=>rows.reduce((sum,n)=>sum+n,0)/rows.length;
assert(mean([0,0,0,6])<mean([2,2,2,2])&&Math.sqrt(mean([0,0,0,36]))>2);
assert.equal(mean([4/20,4/80]),0.125);
assert.equal((4+4)/(20+80),0.08);
const pinball=(actual,forecast,tau)=>Math.max(tau*(actual-forecast),(tau-1)*(actual-forecast));
assert(Math.abs(pinball(30,25,.8)-4)<1e-12&&Math.abs(pinball(30,35,.8)-1)<1e-12);
assert.match(correct("eta-quantile-asymmetry"),/^4 and 1/);
const huber=abs=>abs<=2?abs*abs/2:2*(abs-1);
assert.equal(3*(huber(8)-huber(7)),6);
const [x,y,w,b]=[[2,1],-1,[1,-1],1];
assert.equal(y*(w[0]*x[0]+w[1]*x[1]+b),-2);
assert.deepEqual([w.map((value,i)=>value+y*x[i]),b+y],[[-1,-2],0]);

const sigmoid=z=>1/(1+Math.exp(-z));
const slope=z=>sigmoid(z)*(1-sigmoid(z));
assert(sigmoid(0)===.5&&Math.abs(sigmoid(1)-.73)<.002&&slope(0)>slope(1));
assert.equal(.2/(1-.2),.25);
assert(Math.abs(sigmoid(Math.log(3))-.75)<1e-12);
assert(Math.abs(1-sigmoid(Math.log(3))-.25)<1e-12);
assert(Math.abs(sigmoid(Math.log(2)+Math.log(.5))-.5)<1e-12);
assert.match(correct("probability-odds-logit"),/Odds 1\/4/);
assert.match(correct("logistic-coefficient-and-threshold"),/odds double/);

assert.deepEqual(reviewQuestions(null),core);
const prior={
  completedAt:"2026-12-13T17:00:00Z",
  questionIds:priorCore.map(q=>q.id),
  answers:Object.fromEntries(priorCore.map(q=>[q.id,q.id==="perceptron-skip"?1:q.answer])),
  unsure:{}
};
const tailored=reviewQuestions(prior);
assert(tailored.some(q=>q.id==="perceptron-update-movement"));
assert.deepEqual(tailored.filter(q=>q.topic==="logits"),core.filter(q=>q.topic==="logits"));
assert.deepEqual(fromSavedIds(tailored.map(q=>q.id)),tailored);
assert.equal(fromSavedIds(["invalid"]),null);
assert.deepEqual(reviewQuestions({...prior,completedAt:null}),core);
const index=await readFile(new URL("../review-round2/ml-checks/index.html",import.meta.url),"utf8");
assert(index.includes('href="days-1-6.html"'));
console.log("Verified 15 questions, the numeric feedback, and same-topic adaptation from the previous ML review.");
