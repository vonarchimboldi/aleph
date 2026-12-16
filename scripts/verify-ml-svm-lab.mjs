import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {fitMarginLine,fitXor,lineGeometry,lineTrainingSet,losses,trainPerceptron,updateExample,xorRows} from "../review-round2/ml-checks/svm-lab/model.mjs";

const points=lineTrainingSet("none");
const negative=trainPerceptron(points,[1,2,0,3]);
const positive=trainPerceptron(points,[2,1,3,0]);
assert(negative.converged && positive.converged);
assert.deepEqual(lineGeometry(points,negative),{boundary:1,margin:1});
assert.deepEqual(lineGeometry(points,positive),{boundary:-.5,margin:.5});
const svm=fitMarginLine(points);
assert.deepEqual(lineGeometry(points,svm),{boundary:.5,margin:1.5});
for (const row of points) assert(row.y*(svm.w*row.x+svm.b)>=1-1e-12);
assert.deepEqual(fitMarginLine(lineTrainingSet("far")),svm);
const moved=lineTrainingSet("near");
assert.deepEqual(lineGeometry(moved,fitMarginLine(moved)),{boundary:0,margin:1});

const input={x:.4,y:1,w:1,b:0,rate:.5,lambda:.2};
const close=updateExample(input);
assert.deepEqual(close.perceptron,{w:1,b:0});
assert.equal(close.svm.w,1.1);
assert.equal(close.svm.b,.5);
assert(close.logistic.w>1&&close.logistic.w<close.svm.w);
const far=updateExample({...input,x:1.5});
assert.deepEqual(far.svm,{w:.9,b:0});
assert(far.logistic.w>1);
const wrong=updateExample({...input,x:-.8});
assert.deepEqual(wrong.perceptron,{w:.6,b:.5});
assert.deepEqual(losses(0),[0,Math.log(2),1]);
assert.equal(losses(1)[2],0);

const linear=fitXor("linear"), product=fitXor("product"), quadratic=fitXor("quadratic");
assert(!linear.separates);
assert.equal(xorRows.filter(row=>(linear.score(row.x)>=0?1:-1)===row.y).length,2);
assert.equal(quadratic.weight,1/8);
for (const row of xorRows) {
  assert.equal(row.y*quadratic.score(row.x),1);
  assert.equal(row.y*product.score(row.x),1);
}
assert.equal(quadratic.support.length,4);
for (const test of [[.4,-.5],[0,1],[-.5,-1],[1.8,1.5]]) {
  assert(Math.abs(quadratic.score(test)-product.score(test))<1e-12);
  assert(Math.abs(quadratic.score(test)+test[0]*test[1])<1e-12);
}
const home=await readFile(new URL("../index.html",import.meta.url),"utf8");
assert(home.includes('/review-round2/ml-checks/svm-lab.html'));
console.log("Verified perceptron order, exact max-margin fits, hinge versus logistic updates, and the explicit-feature and kernel XOR scores.");
