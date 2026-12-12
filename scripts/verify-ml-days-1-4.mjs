import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {core, fromSavedIds, reviewQuestions, topics} from "../review-round2/ml-checks/days-1-4-bank.mjs";

assert.equal(core.length,15);
assert.deepEqual(Object.keys(topics).map(topic=>core.filter(q=>q.topic===topic).length),[2,3,4,6]);
assert.equal(new Set(core.map(q=>q.id)).size,core.length);
assert(core.every(q=>q.choices.length===3 && q.choices[q.answer] && q.skill && q.why && q.repair));
assert.deepEqual(core.map(q=>q.answer),[1,0,2,0,1,1,2,0,2,0,1,2,1,0,2]);
const answer = id => {const q=core.find(item=>item.id===id); return q.choices[q.answer];};

const accuracy=(tp,fp)=>1-(20-tp+fp)/100;
const f1=(tp,fp)=>2*tp/(2*tp+fp+(20-tp));
assert(accuracy(10,0)>accuracy(16,8));
assert(f1(10,0)<f1(16,8));
assert.match(answer("accuracy-f1"),/A wins on accuracy. B wins on F1/);
assert.equal(answer("population"),"Precision "+Math.round(100*12/30)+"%, recall "+Math.round(100*12/20)+"%.");
assert(2*4+14<5*4+4);
assert.equal(answer("threshold-cost"),"A, because 22 is less than 24.");

const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
const misses=[[0,0,6],[3,3,3]];
assert(mean(misses[0])<mean(misses[1]));
const squared=misses.map(errors=>mean(errors.map(e=>e**2)));
assert(squared[0]>squared[1] && Math.sqrt(squared[0])>Math.sqrt(squared[1]));
const mapeA=mean([0/20,20/80]),mapeB=mean([8/20,0/80]);
const wmapeA=20/100,wmapeB=8/100;
assert(mapeA<mapeB && wmapeA>wmapeB);
assert.equal(answer("store-weight"),"A on MAPE, B on WMAPE.");
assert.equal(answer("zero-actual"),"MAPE is undefined. WMAPE is "+100*(5+5)/50+"%.");
const pinball=e=>e>=0?0.8*e:Math.abs((1-0.8)*e);
assert.equal(answer("pinball"),`${pinball(5).toFixed(0)} and ${pinball(-5).toFixed(0)}.`);
const h4=(4-1)*2,h5=(5-1)*2;
assert.equal(h5-h4,2);

assert.equal(reviewQuestions(null),core);
assert.equal(reviewQuestions({submittedAt:10,responses:{},unsure:{}}),core);
const tailored=reviewQuestions({submittedAt:10,responses:{"cv-loo":["A"]},unsure:{}});
assert(tailored.some(q=>q.id==="scaling-transfer"));
assert.equal(tailored.length,15);
assert.deepEqual(fromSavedIds(tailored.map(q=>q.id)),tailored);
assert.equal(fromSavedIds(["bad"]),null);
const index=await readFile(new URL("../review-round2/ml-checks/index.html",import.meta.url),"utf8");
assert(index.includes('href="days-1-4.html"'));
console.log("Verified all 15 quiz questions, numerical metric comparisons, the four day topics and targeted substitutions.");
