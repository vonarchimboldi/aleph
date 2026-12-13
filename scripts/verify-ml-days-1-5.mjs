import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {core, fromSavedIds, reviewQuestions, topics} from "../review-round2/ml-checks/days-1-5-bank.mjs";
import {core as earlier} from "../review-round2/ml-checks/days-1-4-bank.mjs";

assert.equal(core.length,15);
assert.deepEqual(Object.keys(topics).map(topic=>core.filter(q=>q.topic===topic).length),[2,2,3,4,4]);
assert.equal(new Set(core.map(q=>q.id)).size,15);
assert(core.every(q=>q.choices[q.answer] && q.why && q.repair));
assert.deepEqual(core.map(q=>q.answer),[2,0,0,2,1,0,2,1,0,2,1,0,2,1,1]);
const answer=id=>{const q=core.find(item=>item.id===id);return q.choices[q.answer];};

const precision=(tp,fp)=>tp/(tp+fp);
const f1=(tp,fp)=>2*tp/(2*tp+fp+20-tp);
assert.equal((15+100-15)/120,100/120);
assert(precision(10,5)>precision(15,15) && f1(10,5)<f1(15,15));
assert.match(answer("precision-f1-cutoff"),/Precision rises, recall falls, and F1 falls/);
const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
const [a,b]=[[0,0,8,0],[3,3,3,3]];
assert(mean(a)<mean(b) && Math.sqrt(mean(a.map(x=>x*x)))>Math.sqrt(mean(b.map(x=>x*x))));
assert.equal(100*(6+6+4)/(20+180),8);
const loss=(y,p,t)=>Math.max(t*(y-p),(t-1)*(y-p));
assert.equal(answer("quantile-eta"),`${loss(24,20,.75)} and ${loss(24,28,.75)}.`);
const huber=e=>e<=3 ? e*e/2 : 3*(e-1.5);
assert.equal(2*(huber(9)-huber(8)),6);

const dot=(weights,x,bias)=>weights[0]*x[0]+weights[1]*x[1]+bias;
assert.equal(dot([2,-1],[1,4],1),-1);
let w=[0,0], bias=0;
for (const [x,y] of [[[1,2],1],[[0,1],-1]]) {
  assert(y*dot(w,x,bias)<=0);
  w=w.map((value,i)=>value+y*x[i]);
  bias+=y;
}
assert.deepEqual([w,bias,dot(w,[0,1],bias)],[[1,1],0,1]);
assert.equal(7-dot([0,2],[0,2],1),2);
assert.equal(1*1,(-1)*(-1));
assert.equal((-1)*1,1*(-1));

assert.deepEqual(reviewQuestions(null),core);
const prior={completedAt:"2026-12-12T20:00:00Z",questionIds:earlier.map(q=>q.id),answers:{huber:2},unsure:{}};
const tailored=reviewQuestions(prior);
assert.equal(tailored.length,15);
assert(tailored.some(q=>q.id==="quiet-store-transfer"));
assert.equal(tailored.filter(q=>q.topic==="perceptron").length,4);
assert.deepEqual(fromSavedIds(tailored.map(q=>q.id)),tailored);
assert.equal(fromSavedIds(["not-an-id"]),null);
const index=await readFile(new URL("../review-round2/ml-checks/index.html",import.meta.url),"utf8");
assert(index.includes('href="days-1-5.html"'));
console.log("Verified 15 cumulative questions, loss arithmetic, perceptron state updates, and one same-topic adaptation.");
