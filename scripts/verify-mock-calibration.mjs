import assert from 'node:assert/strict';
import {candidate} from './mock-review.mjs';
import {anchors,reviewer,compareTrial} from './mock-calibration.mjs';
import {loadReference} from '../gate-da-eval/evaluators/reference.mjs';

const form=await candidate('gate-da-mock-06');
const all=loadReference();
const study=anchors(form);
const references=new Map(all.map(record=>[record.id,record]));
assert.equal(study.length,55);
assert.equal(new Set(study.filter(p=>p.reference).map(p=>p.reference)).size,
  study.filter(p=>p.reference).length);
for(const p of study.filter(p=>p.reference)) {
  const r=references.get(p.reference);
  assert.equal(p.subject,r.subject);
  assert.equal(p.marks,r.marks);
  assert.notEqual(r.officialKey.kind,'marks-to-all');
}
const html=await reviewer(form);
assert(html.includes(form.revisionId)&&html.includes('gate-da-mock-06'));
assert(!html.match(/"why":|"answer":|"key":|officialKey|<script src|fetch\(/));
const sample={...form,form:structuredClone(form.form)};
sample.form.questions[0].prompt='</script><script>throw Error()</script>';
assert(!(await reviewer(sample)).includes(sample.form.questions[0].prompt));

const answer=q=>q.type==='NAT'?String(form.key[q.number-1].answer[0]):form.key[q.number-1].answer;
const fake={paper:form.id,revisionId:form.revisionId,reviewer:'synthetic',preparation:'Test fixture only',
  firstExposure:true,started:100000,ended:100000+65*1000+1300,
  pauses:[{start:100200,stop:101500}],
  items:form.paper.map(q=>({number:q.number,seconds:1,response:q.number===2?null:answer(q)}))};
const controls=study.filter(p=>p.reference&&p.referenceFormat===p.format).map(({reference,number})=>{
  const k=references.get(reference).officialKey;
  return {number,reference,seenBefore:false,seconds:2,response:k.kind==='choices'?k.letters:k.from};
});
const summary=compareTrial(form,fake,controls);
assert.equal(summary.firstPass.correct,64);
assert.equal(summary.interruptionMs,1300);
assert.deepEqual(summary.skips,[2]);
assert.deepEqual(summary.unseen,[]);
assert.equal(summary.pairs.length,controls.length);
for (const section of Object.values(summary.matched)) {
  assert.equal(section.mock.accuracy,1);
  assert.equal(section.official.accuracy,1);
  assert.equal(section.mock.medianSeconds,1);
  assert.equal(section.official.medianSeconds,2);
}
assert.equal(compareTrial(form,fake,[{...controls[0],seenBefore:true}]).pairs.length,0);
assert.throws(()=>compareTrial(form,fake,[controls[0],controls[0]]));
assert.throws(()=>compareTrial(form,{...fake,firstExposure:false}));
assert.throws(()=>compareTrial(form,{...fake,revisionId:'f'.repeat(64)}));
assert.throws(()=>compareTrial(form,{...fake,ended:fake.ended+2000}));
assert.throws(()=>compareTrial(form,{...fake,items:[fake.items[2],...fake.items.slice(1)]}));
assert.throws(()=>compareTrial(form,{...fake,pauses:[{start:0,stop:1300}]}));
console.log('Verified matched controls, blind HTML, scoring, timing, exposure and stale revision checks using synthetic data.');
