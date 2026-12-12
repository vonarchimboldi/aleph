import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";

const file=await readFile(new URL("../review-round2/ml-checks/perceptron.html",import.meta.url),"utf8");
const scripts=[...file.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,2);
scripts.forEach(script=>new vm.Script(script[1]));
const result=JSON.parse(vm.runInNewContext(scripts[0][1]+`
const positive=revise({w:[-1,0],b:0},reading("P",[2,1],1));
const negative=revise({w:[1,1],b:1},reading("N",[1,0],-1));
const linear=startRun(training);
finishPass(linear);
finishPass(linear);
const fixedOrder=startRun(xor);
for(let i=0;i<6;i++) finishPass(fixedOrder);
const lift=startRun(xor.map(p=>reading(p.name,[p.x[0]*p.x[1]],p.label)));
while(!lift.finished && lift.passes<6) finishPass(lift);
JSON.stringify({positive,negative,linear, fixedOrder, lift, answers:checks.map(q=>q.answer)})
`));
assert.equal(result.positive.before,-2);
assert.equal(result.positive.after,4);
assert.deepEqual(result.negative.next,{w:[0,1],b:0});
assert.equal(result.negative.after,0);
assert.equal(result.linear.total,3);
assert(result.linear.finished);
assert.equal(result.linear.trace.find(step=>step.name==="B" && step.pass===1).signed,0);
assert.equal(result.linear.trace.find(step=>step.name==="C" && step.pass===1).updated,false);
assert.equal(result.fixedOrder.total,24);
assert.deepEqual(result.fixedOrder.state,{w:[0,0],b:0});
assert(!result.fixedOrder.finished);
assert(result.lift.finished);
assert.deepEqual(result.lift.state,{w:[-2],b:0});
assert.deepEqual(result.answers,[1,0,2,0,1,2]);
console.log("Verified linear scores and updates, the full separable trace, the XOR cycle, and separability with the product feature.");
