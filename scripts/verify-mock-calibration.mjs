import assert from 'node:assert/strict';
import {assess,candidate,requireApproval} from './mock-review.mjs';
import {anchors,reviewer,compareTrial} from './mock-calibration.mjs';
import {compareWorkload} from '../gate-da-eval/evaluators/comparison.mjs';
import {loadReference,years} from '../gate-da-eval/evaluators/reference.mjs';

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

// Synthetic paired ratings. The benchmark uses the two readers' own labels
// even if every stored author label says D4.
const comparisonSample=years.flatMap(year=>[1,2].flatMap(marks=>
  all.filter(q=>q.year===year&&q.marks===marks&&q.officialKey.kind!=='marks-to-all').slice(0,10)));
const controlsForReview=comparisonSample.map(q=>({...q,level:'D4'}));
const ids=[...form.form.questions.slice(10).map(q=>'M-'+q.number),...comparisonSample.map(q=>q.id)];
const rows=ids.map(id=>({id,level:'D2',structural:false,work:'standard',reason:'Apply the definition.'}));
const evidence={revisionId:form.revisionId,reviewers:['a','b'].map(name=>({name,items:structuredClone(rows)}))};
const compare=data=>compareWorkload(form.form.questions,controlsForReview,data);
const reference=compare(evidence);
assert.deepEqual(reference.findings,[]);
assert.equal(reference.profiles[0][2].past,30);
assert.equal(reference.profiles[0][2].gaps.reasoning.delta,0);
const changedRatings=structuredClone(evidence);
const items=changedRatings.reviewers[0].items;
for(const row of items.slice(25,28))row.level='D3';
assert.deepEqual(compare(changedRatings).findings,[]); // 3/30 at the boundary
items[28].level='D3';
assert.equal(compare(changedRatings).findings.length,1); // within band only
const lighter=structuredClone(evidence);
for(const row of lighter.reviewers[1].items.filter(q=>q.id.startsWith('DA-')))row.work='long';
assert.equal(compare(lighter).findings.length,3);
const quick=structuredClone(evidence);
for(const row of quick.reviewers[0].items.slice(0,5))row.work='short';
assert.equal(compare(quick).observations.length,1);
assert.deepEqual(compare(quick).findings,[]);
for(const change of [
  r=>r[1].name=' A ',
  r=>r[0].items.pop(),
  r=>r[0].items.push(rows[0]),
  r=>r[0].items[0].reason=' ',
  r=>r[0].items[0].id='M-10',
  r=>r[0].items[0].work='estimated',
  r=>r.forEach(x=>x.items=x.items.filter(y=>!y.id.startsWith('DA-2026-')))
]) {
  const copy=structuredClone(evidence);
  change(copy.reviewers);
  assert.throws(()=>compare(copy));
}
await assert.rejects(assess(form,{revisionId:form.revisionId,comparison:{...evidence,revisionId:'x'}}),/Stale comparison/);
const incomplete=await assess(form,{revisionId:form.revisionId,comparison:evidence});
assert(incomplete.result.findings.some(row=>row.detail.includes('timing trial')));
assert.throws(()=>requireApproval(form,{protocol:'blind-v1',revisionId:form.revisionId,comparison:evidence},incomplete.result),/revise/);
console.log('Verified same-reviewer workload comparisons, mark bands, sample coverage, revision and remaining release checks.');
