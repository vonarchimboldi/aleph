import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

import {mockKeyRow} from '../api/_mock-receipts.js';
import {loadReference} from '../gate-da-eval/evaluators/reference.mjs';
import {blindPacket} from '../gate-da-eval/evaluators/blind.mjs';
import {forms} from '../mock-prep/exam-reference.js';
import {examProjection} from '../mock-prep/exam-projection.js';
import {assess,compareScoring,candidate,requireApproval} from './mock-review.mjs';
import {verifyCatalog} from './mock-release-checks.mjs';
import {forecastPrepared} from '../mock-prep/forecast-release.js';

const id='gate-da-mock-05';
const c=await candidate(id);
const catalog=JSON.parse(await readFile(new URL('../mock-prep/catalog.json',import.meta.url)));
const stamp=catalog.find(m=>m.id===id);
const scoring=await verifyCatalog(stamp);
assert.deepEqual(scoring,{rows:65,marks:100,choices:415,numbers:15});
const packet=blindPacket(c.form.questions);
for(const row of packet.questions) {
  assert.deepEqual(Object.keys(row).sort(),['number','format','marks','fingerprint','prompt',...(row.options?['options']:[])].sort());
}
const {result,replayed}=await assess(c);
assert.equal(result.verdict,'revise');
assert.equal(result.correctness.verified,replayed.length);
assert.equal(result.correctness.incorrect,0);
assert.equal(result.correctness.unresolved,65-replayed.length);
assert(result.questions.every(q=>!q.blindRoute.complete));
assert.throws(()=>requireApproval(c,{revisionId:c.revisionId,protocol:'blind-v1'},result),/revise/);
await assert.rejects(assess(c,{revisionId:'0'.repeat(64)}),/different/);
const lookup=(id,i)=>i===60?['MCQ',2,['D']]:mockKeyRow(id,i);
assert.throws(()=>compareScoring(c,lookup),/Q60/);
const modified={...c,form:structuredClone(c.form)};
modified.form.questions[59].key=['A'];
await assert.rejects(assess(modified),/Q60/);
const changed=structuredClone(stamp);
changed.paper.forecastRevision='b'.repeat(64);
await assert.rejects(verifyCatalog(changed),/after approval/);
const fake={...stamp,id:'gate-da-mock-06'};
assert(!forecastPrepared(fake));
assert(!forecastPrepared({...fake,paper:{...fake.paper,review:{verdict:'accept'}}}));
assert.deepEqual(examProjection([]),null);
const history=loadReference();
for(const form of forms) {
  const source=history.filter(q=>q.year===form.year).sort((a,b)=>a.number-b.number);
  assert.equal(source.length,55);
  assert.equal(form.items.reduce((s,t)=>s+t[2],0),85);
  assert.deepEqual(form.items,source.map(q=>[q.subject,q.format,q.marks,q.concept]));
}
// Passed key and scoring cross-checks, stale forms, blind packet redaction, missing reviews and all three historical form references.');


const old=structuredClone(c.form.questions);
old[59].options=['7≤x<8','x≤6','6<x<7','x≥8'];
const {replay}=await import('./check-mock-05-math.mjs');
// The first published MCQ omitted the union, even though the letter in the two keys agreed.
assert.equal(replay(old)[59].answer,'');

assert.equal(result.correctness.verified,16);
assert.equal(result.correctness.unresolved,49);
const changedKey=structuredClone(c.key);
changedKey[59].answer=['A'];
assert.throws(()=>compareScoring({...c,key:changedKey}),/Q60/);

console.log('Checked the first-release Q60 defect, the corrected boundary cases, proof gaps, server disagreement and three GATE mixes.');

const {releaseAuditsById}=await import('../api/_mock-review-receipts.js');
assert.equal(releaseAuditsById[id].revisionId,c.revisionId);
assert.equal(releaseAuditsById[id].checked,result.correctness.verified);
assert.equal(releaseAuditsById[id].pending,result.correctness.unresolved);
assert.equal(releaseAuditsById[id].verdict,result.verdict);

const trialInput={...c,id:'gate-da-mock-06'};
const screened=await assess(trialInput);
assert.throws(()=>requireApproval(trialInput,{revisionId:c.revisionId,protocol:'blind-v1'},screened.result));
assert.equal(screened.result.correctness.verified,0);
const oldPacket=structuredClone(packet);
oldPacket.questions[59].prompt+=' Added condition.';
const {questionFingerprint}=await import('../gate-da-eval/evaluators/key.mjs');
assert.notEqual(questionFingerprint(oldPacket.questions[59]),oldPacket.questions[59].fingerprint);
const alternatives=JSON.parse(JSON.stringify(c.form.questions));
alternatives[59].options[1]='x<6 or x>7';
assert.equal(replay(alternatives)[59].answer,'');

const {auditRelease}=await import('./mock-release-checks.mjs');
await assert.rejects(auditRelease('gate-da-mock-05','1'.repeat(64)),/changed/);
const changedPrompt=structuredClone(c.form);
changedPrompt.questions[0].prompt+=' Edited.';
assert.notEqual(questionFingerprint(changedPrompt.questions[0]),packet.questions[0].fingerprint);
const prior=await assess({...c,id:'gate-da-mock-06'});
assert.throws(()=>requireApproval({...c,id:'gate-da-mock-06'},{revisionId:c.revisionId,protocol:'blind-v1'},prior.result),/revise/);

const {omittedQuestions,auditForForm}=await import('../api/_mock-review-receipts.js');
const firstRelease='0ba7f73e18038e51408e639b2e108cd18d5a8fe85d932b7ad2fed41666b45ce4';
assert.deepEqual(omittedQuestions(id,firstRelease),[60]);
assert.deepEqual(omittedQuestions(id,c.revisionId),[]);
assert.deepEqual(omittedQuestions('gate-da-mock-06',firstRelease),[]);
assert.equal(auditForForm(id,firstRelease).verdict,'revise');
