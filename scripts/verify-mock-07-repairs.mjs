import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {mockSevenRepairSets as sets} from '../api/_mock07-repair-bank.js';
import {mockFeedbackAction} from '../api/_mock-feedback.js';
import {gradePracticeResponse,mockReceiptAction} from '../api/_mock-receipts.js';
import {paper} from '../mock-prep/mock-07/paper.mjs';
import {key} from '../mock-prep/mock-07/key.mjs';
import {mintStudyAdminToken} from './study-admin.mjs';

const anchors=sets.flatMap(set=>set.anchors);

const expected=[
  ['C','B','ACD',1,'D'],[4,'AB','C',2,'ACD'],['AB','C',4,'ACD','B'],
  ['B',33,'ABD',16,'C'],['A','BCD',1,'C','ACD'],[10,10,'C','ACD',30],
  [6,8,'B','ACD',7],[6,'B','ABC',5,'D'],['AC','B',1,'B','C'],['B','C','A','D','ABD']
];
assert.deepEqual(anchors,[45,52,50,44,54,65,58,42,28,2]);
assert.deepEqual(sets.map(s=>s.day),[2,2,3,4,4,4,4,4,4,4]);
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
const now=Date.now(),paperId='gate-da-mock-07',attempt=randomUUID();
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
const adminToken=mintStudyAdminToken(privateKey,'user-priyanka',now);
const {url}=await mockReceiptAction({action:'link',paperId,adminToken},now,publicKey);
const token=new URL(url,'https://aleph-alpha.io').hash.slice('#sync='.length);
const answers=Object.fromEntries(paper.map((q,i)=>[q.number,q.type==='NAT'?String(key[i].answer[0]):key[i].answer]));
for(const number of anchors) {
  if(number===2){delete answers[number];continue;}
  const q=paper[number-1];
  if(q.type==='NAT') answers[number]=String(key[number-1].answer[0]+1);
  else answers[number]=[key[number-1].answer.includes('A')?'B':'A'];
}
await mockReceiptAction({action:'submit',paperId,token,attemptId:attempt,started:now-1000,finished:now-200,answers},now,publicKey);


const call=(action,data={})=>mockFeedbackAction({action,paperId,attempt,token,...data},{now,publicKey});
const queue=(await call('tutor-list')).sessions.flat().map(row=>row.number);
assert.deepEqual(queue.sort((a,b)=>a-b),anchors.slice().sort((a,b)=>a-b));
const {attempts}=await call('study');
assert.equal(attempts[0].tutorProgress.total,10);
assert.equal(attempts[0].plan.retest.length,9);
assert.deepEqual(attempts[0].plan.priorities.map(p=>p.questions[0]),[45,52,50]);
const initial=await call('curated-view');
assert.equal(initial.sets.length,10);
assert(initial.sets.at(-1).anchors[0].blank);
assert(initial.sets.every(s=>!s.ready&&!s.questions&&!s.steps&&!s.firstAnswer));
const {id:set,questions:[{id:question}]}=sets[0];
await assert.rejects(call('curated-hint',{set,question}),e=>e.status===409);
await call('tutor-answer',{number:45,turn:0,answer:'I checked the overlap but could not test the second dependency.',coverage:'not-covered',exposure:'no'});
await call('tutor-advance',{number:45});
const opened=await call('curated-view');
const ready=opened.sets[0];
assert(ready.ready && ready.steps.length===2);
assert(ready.questions.every(q=>!q.answer&&!q.hint&&!q.why));
assert(opened.sets.slice(1).every(s=>!s.ready&&!s.questions));
await call('curated-hint',{set,question});
const {item}=await call('curated-answer',{set,question,response:['C'],work:'Q determines QR and each rule occurs on one side.',withHelp:false});
assert(item.submission.correct && item.submission.assisted && item.why);
const independent=await call('curated-answer',{set,question:sets[0].questions[1].id,response:['B'],
  work:'B alone cannot reconstruct a side.',withHelp:false});
assert(independent.item.submission.correct && !independent.item.submission.assisted);
const summary=(await call('study')).attempts[0].curatedPractice[0];
assert.equal(summary.independent,1);
assert.equal(summary.attempted,2);
// The fresh timed items are separate from hints and original redos.
const html=readFileSync(new URL('../mock-prep/mock-07/mixed-retest.html',import.meta.url),'utf8');
const problems=JSON.parse(html.split('const problems=')[1].split(';\nconst byId=')[0]);
assert.deepEqual(problems.map(q=>q[2]),[9,'ACD','B',5,'ABD','A',1,'ACD']);
for(const [kind,prompt,answer,why,choices] of problems) {
  assert(prompt && why);
  assert(!paper.some(q=>q.prompt===prompt));
  assert(!sets.some(s=>s.questions.some(q=>q.prompt===prompt)));
  if(kind==='NAT') assert.equal(typeof answer,'number');
  else {
    assert.equal(new Set(choices).size,4);
    assert.match(answer,kind==='MCQ'?/^[A-D]$/:/^[A-D]{2,4}$/);
  }
}
const other=randomUUID();
await mockReceiptAction({action:'submit',paperId,token,attemptId:other,started:now-1000,finished:now-100,
  answers:{45:key[44].answer}},now,publicKey);
assert(!(await call('curated-view',{attempt:other})).sets.some(s=>s.id===set));
assert.deepEqual((await call('curated-view',{attempt:other})).sets[0].anchors.map(a=>a.number),[52]);
console.log('Checked all 50 keys, wrong responses, priority order, diagnostic gates, hint attribution and attempt isolation.');
