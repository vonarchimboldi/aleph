import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";

const html=await readFile(new URL("../review-round2/ml-checks/logistic-regression.html",import.meta.url),"utf8");
const scripts=[...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,2);
scripts.forEach(script=>new vm.Script(script[1]));
const result=JSON.parse(vm.runInNewContext(scripts[0][1]+`
JSON.stringify({
  probabilities:[-1,0,1].map(sigmoid),
  slopes:[-4,-1,0,1,4].map(slope),
  fromProbability:scales("probability",.8),
  fromOdds:scales("odds",.25),
  fromLogOdds:scales("logodds",Math.log(1/3)),
  invalid:[scales("probability",0),scales("probability",1),scales("odds",0)],
  feature:scales("logodds",Math.log(1.5)+Math.log(2)),
  correct:oneStep(1,1),certain:oneStep(3,1),wrong:oneStep(1,0),
  initial:evaluateFit(fitData,0,0),
  fitStep:updateFit(fitData,0,0,1),
  losses:[0.1,1,8].map(rate=>{
    const next=updateFit(fitData,0,0,rate);
    return evaluateFit(fitData,next.w,next.b).loss;
  }),
  stochastic:updateFit([[2,1]],0,0,.5),
  answers:checks.map(question=>question.answer)
})
`));
const near=(a,b)=>assert(Math.abs(a-b)<1e-10);
near(result.probabilities[0]+result.probabilities[2],1);
near(result.probabilities[1],.5);
near(result.probabilities[2],1/(1+1/Math.E));
near(result.slopes[2],.25);
near(result.slopes[1],result.slopes[3]);
assert(result.slopes[2]>result.slopes[3] && result.slopes[3]>result.slopes[4]);
near(result.fromProbability.odds,4);
near(result.fromProbability.logodds,Math.log(4));
near(result.fromOdds.probability,.2);
near(result.fromLogOdds.probability,.25);
assert.deepEqual(result.invalid,[null,null,null]);
near(result.feature.odds,3);
near(result.feature.probability,.75);
near(result.correct.perceptron,1);
near(result.correct.logistic,2-result.correct.p);
assert(0<result.certain.logistic-3 && result.certain.logistic-3<result.correct.logistic-1);
near(result.wrong.perceptron,0);
near(result.wrong.logistic,1-result.wrong.p);
assert.deepEqual(result.answers,[1,0,2,1,0,2]);
near(result.initial.loss,Math.log(2));
near(result.initial.weightGradient,-.4);
near(result.initial.biasGradient,-.1);
assert.deepEqual(result.fitStep,{w:.4,b:.1});
assert(result.losses[1]<result.losses[0] && result.losses[0]<result.initial.loss);
assert(result.losses[2]>result.initial.loss);
assert.deepEqual(result.stochastic,{w:.5,b:.25});
console.log("Verified sigmoid, log odds, the first batch and stochastic updates, and learning-rate effects.");
