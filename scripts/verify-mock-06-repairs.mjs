import assert from 'node:assert/strict';
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {mockSixRepairSets as sets} from '../api/_mock06-repair-bank.js';
import {mockFeedbackAction} from '../api/_mock-feedback.js';
import {gradePracticeResponse,mockReceiptAction} from '../api/_mock-receipts.js';
import {paper} from '../mock-prep/mock-06/paper.mjs';
import {key} from '../mock-prep/mock-06/key.mjs';
import {mintStudyAdminToken} from './study-admin.mjs';

const anchors=sets.flatMap(set=>set.anchors);

const expected=[
  [16,'B',6,'BCD','C'],[3,'BC',7,'D',25],[4,3,9,'ACD',26],[3,1,2,'B',8192],
  [4,8,1,'ABD',175],[5,8,'A',4,'ACD'],[21,15,4,'C',-3.5],[180,0.25,'B','ABC',36],
  [-15,2,'ACD',27,'B'],[5,'C','AC',4,'B']
];
assert.deepEqual(anchors,[54,38,48,61,39,57,65,55,47,62]);
assert.equal(new Set(sets.flatMap(set=>set.questions.map(q=>q.id))).size,50);
for(const [i,set] of sets.entries()){
  assert(set.launch && set.first && set.firstAnswer && set.idea);
  assert(set.steps.length>=2 && set.reflection);
  assert.equal(set.questions.length,5);
  for(const [j,q] of set.questions.entries()){
    assert(q.prompt && q.hint && q.why && q.skill);
    if(q.options) assert.equal(new Set(q.options).size,4);
    assert.equal(q.marks,2);
    assert.equal(q.type,typeof expected[i][j]==='number'?'NAT':expected[i][j].length>1?'MSQ':'MCQ');
    const result=expected[i][j];
    const wrong=q.type==='NAT'?String(result+1):[result==='A'?'B':'A'];
    assert(!gradePracticeResponse(q,wrong).correct,q.id);
    assert(gradePracticeResponse(q,q.type==='NAT'?String(result):[...result]).correct,q.id);
  }
}
for(const name of ['KV_REST_API_URL','UPSTASH_REDIS_REST_URL','aleph_KV_REST_API_URL']) assert(!process.env[name]);
process.env.ALEPH_DIAGNOSTIC_MEMORY='1';
const now=Date.now(),paperId='gate-da-mock-06',attempt=randomUUID();
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
const adminToken=mintStudyAdminToken(privateKey,'user-priyanka',now);
const {url}=await mockReceiptAction({action:'link',paperId,adminToken},now,publicKey);
const token=new URL(url,'https://aleph-alpha.io').hash.slice('#sync='.length);
const answers=Object.fromEntries(paper.map((q,i)=>[q.number,q.type==='NAT'?String(key[i].answer[0]):key[i].answer]));
for(const number of anchors) {
  const q=paper[number-1];
  if(q.type==='NAT') answers[number]=String(key[number-1].answer[0]+1);
  else answers[number]=[key[number-1].answer.includes('A')?'B':'A'];
}
await mockReceiptAction({action:'submit',paperId,token,attemptId:attempt,started:now-1000,finished:now-200,answers},now,publicKey);


const call=(action,data={})=>mockFeedbackAction({action,paperId,attempt,token,...data},{now,publicKey});
const queue=(await call('tutor-list')).sessions.flat().map(row=>row.number);
assert.deepEqual(queue,anchors);
const {attempts}=await call('study');
assert.equal(attempts[0].tutorProgress.total,10);
assert.equal(attempts[0].plan.retest.length,10);
assert.deepEqual(attempts[0].plan.priorities.map(p=>p.questions[0]),[54,38,48]);
const initial=await call('curated-view');
assert.equal(initial.sets.length,10);
assert(initial.sets.every(s=>!s.ready&&!s.questions&&!s.steps&&!s.firstAnswer));
const {id:set,questions:[{id:question}]}=sets[0];
await assert.rejects(call('curated-hint',{set,question}),e=>e.status===409);
await call('tutor-answer',{number:54,turn:0,answer:'I traced the larger child but did not know how to rule a position out.',coverage:'not-covered',exposure:'no'});
await call('tutor-advance',{number:54});
const opened=await call('curated-view');
const ready=opened.sets[0];
assert(ready.ready && ready.steps.length===3);
assert(ready.questions.every(q=>!q.answer&&!q.hint&&!q.why));
assert(opened.sets.slice(1).every(s=>!s.ready&&!s.questions));
await call('curated-hint',{set,question});
const {item}=await call('curated-answer',{set,question,response:'16',work:'The ancestors are at 9,4,2 and 1.',withHelp:false});
assert(item.submission.correct && item.submission.assisted && item.why);
const independent=await call('curated-answer',{set,question:sets[0].questions[1].id,response:['B'],
  work:'Index 7 was above the old last position.',withHelp:false});
assert(independent.item.submission.correct && !independent.item.submission.assisted);
const summary=(await call('study')).attempts[0].curatedPractice[0];
assert.equal(summary.independent,1);
assert.equal(summary.attempted,2);
const other=randomUUID();
await mockReceiptAction({action:'submit',paperId,token,attemptId:other,started:now-1000,finished:now-100,
  answers:{54:key[53].answer}},now,publicKey);
assert(!(await call('curated-view',{attempt:other})).sets.some(s=>s.id===set));
assert.deepEqual((await call('curated-view',{attempt:other})).sets[0].anchors.map(a=>a.number),[38]);
console.log('Checked all 50 keys, wrong responses, priority order, diagnostic gates, hint attribution and attempt isolation.');
