import assert from 'node:assert/strict';
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {mockFiveRepairSets as sets} from '../api/_mock05-repair-bank.js';
import {mockFeedbackAction} from '../api/_mock-feedback.js';
import {gradePracticeResponse,mockReceiptAction} from '../api/_mock-receipts.js';
import {paper} from '../mock-prep/mock-05/paper.mjs';
import {key} from '../mock-prep/mock-05/key.mjs';
import {mintStudyAdminToken} from './study-admin.mjs';

const anchors=sets.flatMap(set=>set.anchors);

import {omittedQuestions} from '../api/_mock-review-receipts.js';
const expected=[
  [3,12,32,'BC',18],['BD',2,'B',48,'ACD'],[0.5,'D',4,'C',8],
  ['B',6,'AC',2,'B'],[12,9,14,16,11],[0.1,0.25,'C',3,0.75],
  [2,'C',0,'AC',1],[15,20,8,13,40],[13,16,'BCD',9,21],
  [3,40,3,10,0.33],[4,2,1,'C',2]
];
assert.deepEqual(anchors,[56,49,55,44,58,42,48,28,54,61,63]);
assert.equal(new Set(sets.flatMap(set=>set.questions.map(q=>q.id))).size,55);
for(const [i,set] of sets.entries()){
  assert(set.launch && set.first && set.firstAnswer && set.idea);
  if(i<3) assert(set.steps.length===3 && set.references[0].check && set.reflection);
  assert.equal(set.questions.length,5);
  for(const [j,q] of set.questions.entries()){
    assert(q.prompt && q.hint && q.why && q.skill);
    if(q.options) assert.equal(new Set(q.options).size,4);
    const result=expected[i][j];
    assert(gradePracticeResponse(q,q.type==='NAT'?String(result):[...result]).correct,q.id);
  }
}
for(const name of ['KV_REST_API_URL','UPSTASH_REDIS_REST_URL','aleph_KV_REST_API_URL']) assert(!process.env[name]);
process.env.ALEPH_DIAGNOSTIC_MEMORY='1';
const now=Date.now(),paperId='gate-da-mock-05',attempt=randomUUID();
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
const adminToken=mintStudyAdminToken(privateKey,'user-priyanka',now);
const {url}=await mockReceiptAction({action:'link',paperId,adminToken},now,publicKey);
const token=new URL(url,'https://aleph-alpha.io').hash.slice('#sync='.length);
const legacy='0ba7f73e18038e51408e639b2e108cd18d5a8fe85d932b7ad2fed41666b45ce4';
assert.deepEqual(omittedQuestions(paperId,legacy),[60]);
const answers=Object.fromEntries(paper.map((q,i)=>[q.number,q.type==='NAT'?String(key[i].answer[0]):key[i].answer]));
for(const number of [...anchors,60]) {
  const q=paper[number-1];
  if(q.type==='NAT') answers[number]=String(key[number-1].answer[0]+1);
  else answers[number]=[key[number-1].answer.includes('A')?'B':'A'];
}
await mockReceiptAction({action:'submit',paperId,token,attemptId:attempt,forecastRevision:legacy,started:now-1000,finished:now-200,answers},now,publicKey);


const call=(action,data={})=>mockFeedbackAction({action,paperId,attempt,token,...data},{now,publicKey});
const queue=(await call('tutor-list')).sessions.flat().map(row=>row.number);
assert.deepEqual(queue,anchors);
await assert.rejects(call('tutor-question',{number:60}),e=>e.status===400);
const {attempts}=await call('study');
assert.equal(attempts[0].tutorProgress.total,11);
assert.equal(attempts[0].plan.retest.length,11);
assert.deepEqual(attempts[0].plan.priorities.map(p=>p.questions[0]),[56,49,55]);
assert(!attempts[0].plan.retest.some(q=>q.number===60));
const initial=await call('curated-view');
assert.equal(initial.sets.length,11);
assert(initial.sets.every(s=>!s.ready&&!s.questions&&!s.steps&&!s.firstAnswer));
const {id:set,questions:[{id:question}]}=sets[0];
await assert.rejects(call('curated-hint',{set,question}),e=>e.status===409);
await call('tutor-answer',{number:56,turn:0,answer:'I could not decide how to pair repetitions.',coverage:'not-covered',exposure:'no'});
await call('tutor-advance',{number:56});
const opened=await call('curated-view');
const ready=opened.sets[0];
assert(ready.ready && ready.steps.length===3);
assert(ready.questions.every(q=>!q.answer&&!q.hint&&!q.why));
assert(opened.sets.slice(1).every(s=>!s.ready&&!s.questions));
await call('curated-hint',{set,question});
const {item}=await call('curated-answer',{set,question,response:'3',work:'Four common values give at most seven pairs.',withHelp:false});
assert(item.submission.correct && item.submission.assisted && item.why);
const other=randomUUID();
await mockReceiptAction({action:'submit',paperId,token,attemptId:other,started:now-1000,finished:now-100,
  answers:{56:key[55].answer}},now,publicKey);
assert(!(await call('curated-view',{attempt:other})).sets.some(s=>s.id===set));
assert((await call('tutor-list',{attempt:other})).sessions.flat().some(q=>q.number===60));
console.log('Checked 55 questions, the version-specific exclusion, diagnostic gates, hint attribution and assignment by attempt.');
