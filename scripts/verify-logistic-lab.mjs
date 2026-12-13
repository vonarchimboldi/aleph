import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {iris} from "../review-round2/ml-checks/logistic-lab/iris.mjs";
import {confusion,fit,inOriginalUnits,logit,meanFit,score,sigmoid,step,trainScale,transform,xorFeatures,xorRows,zero} from "../review-round2/ml-checks/logistic-lab/model.mjs";

const close=(actual,expected,tolerance=1e-7)=>assert(Math.abs(actual-expected)<tolerance,`${actual} should be close to ${expected}`);
const training=iris.filter(row=>!row.holdout);
const test=iris.filter(row=>row.holdout);
assert.deepEqual([training.length,test.length], [80,20]);
for(const [rows, count] of [[training,40],[test,10]]) {
  assert.equal(rows.filter(row=>row.y===1).length,count);
  assert(rows.every(row=>row.x.every(value=>Number.isFinite(value)&&value>0)));
}
const scale=trainScale(training);
const normal=training.map(row=>({...row,x:transform(scale,row.x)}));
for(const j of [0,1]) {
  close(normal.reduce((sum,row)=>sum+row.x[j]/80,0),0);
  close(normal.reduce((sum,row)=>sum+row.x[j]**2/80,0),1);
}

// Compare the analytical gradient with central differences away from zero.
const arbitrary={weights:[.37,-.56],bias:.13}, dx=1e-5;
const analytic=meanFit(normal,arbitrary);
for(const j of [0,1,2]) {
  const moved=delta=>({
    bias:arbitrary.bias+(j===2?delta:0),
    weights:arbitrary.weights.map((weight,i)=>weight+(i===j?delta:0))
  });
  const numeric=(meanFit(normal,moved(dx)).loss-meanFit(normal,moved(-dx)).loss)/(2*dx);
  close(numeric,j===2?analytic.bias:analytic.weights[j]);
}
assert(Number.isFinite(meanFit([{x:[1],y:0}],{weights:[1000],bias:0}).loss));
assert.equal(meanFit([{x:[1],y:1}],{weights:[1000],bias:0}).loss,0);
const start=meanFit(normal,zero(2));
close(start.loss,Math.log(2));
close(start.bias,0);
assert(meanFit(normal,step(zero(2),start,.4)).loss<start.loss);

const best=fit(normal,zero(2));
assert(best.converged);
assert(best.losses.every((loss,i)=>i===0||loss<best.losses[i-1]));
close(best.losses.at(-1),.100640588);
const raw=inOriginalUnits(best.parameters,scale);
close(raw.weights[0],3.1972,.001);
close(raw.weights[1],13.8776,.001);
for(const row of iris) close(score(raw,row.x),score(best.parameters,transform(scale,row.x)));
const evaluate=x=>sigmoid(score(raw,x));
assert.deepEqual(confusion(training,evaluate),{tp:38,tn:38,fp:2,fn:2});
assert.deepEqual(confusion(test,evaluate),{tp:8,tn:10,fp:0,fn:2});
const strict=confusion(test,evaluate,.8);
assert(strict.tp<=8&&strict.fp===0);
close(sigmoid(logit(.8)),.8);
const px=[5,1.7], improved=[5.1,1.7];
close(Math.exp(score(raw,improved)-score(raw,px)),Math.exp(.1*raw.weights[0]));

const base=fit(xorRows,zero(2),.02);
assert.deepEqual(base.parameters,zero(2));
assert.deepEqual(confusion(xorRows,x=>sigmoid(score(base.parameters,x))),{tp:2,tn:0,fp:2,fn:0});
const product=xorRows.map(row=>({...row,x:xorFeatures(row.x,true)}));
const lifted=fit(product,zero(3),.02);
assert(lifted.converged&&lifted.parameters.weights[2]<0);
assert.deepEqual(confusion(product,x=>sigmoid(score(lifted.parameters,x))),{tp:2,tn:2,fp:0,fn:0});
const page=await readFile(new URL("../review-round2/ml-checks/logistic-lab.html",import.meta.url),"utf8");
assert(page.includes('id="fit-model"')&&page.includes('id="add-product"')&&page.includes("80 training flowers and 20 holdout flowers"));
console.log("Verified fitted weights, numerical gradients, held-out results, threshold invariants, coefficient odds and the XOR feature lift.");
