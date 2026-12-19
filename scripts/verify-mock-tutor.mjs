import assert from 'node:assert/strict';
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {mockFeedbackAction} from '../api/_mock-feedback.js';
import {mockReceiptAction} from '../api/_mock-receipts.js';
import {mintStudyAdminToken} from './study-admin.mjs';
import {paper} from '../mock-prep/mock-03/paper.mjs';
import {key} from '../mock-prep/mock-03/key.mjs';

for(const name of ['KV_REST_API_URL','UPSTASH_REDIS_REST_URL','aleph_KV_REST_API_URL']) assert(!process.env[name]);
process.env.ALEPH_DIAGNOSTIC_MEMORY='1';
const now=Date.now(),{publicKey,privateKey}=generateKeyPairSync('ed25519');
const paperId='gate-da-mock-03',attempt=randomUUID();
const adminToken=mintStudyAdminToken(privateKey,'user-priyanka',now);
const {url}=await mockReceiptAction({action:'link',paperId,adminToken},now,publicKey);
const token=url.split('#sync=')[1];
const answers=Object.fromEntries(paper.map((q,i)=>[q.number,q.type==='NAT'?String(key[i].answer[0]):key[i].answer]));
answers[2]=['A'];
answers[6]=['A'];
delete answers[7];
const text='I applied the second percentage to the starting value.';
const second='The new base should have been the value after the first increase.';
let followUps=0,analyses=0,packs=0;
const generate=async({content,schema})=>{
  const data=JSON.parse(content[0].text);
  if(schema.properties.question) {
    followUps++;
    assert.equal(data.referenceAnswer,undefined);
    assert.equal(data.referenceReasoning,undefined);
    assert.equal(data.turns[0].answer,text);
    assert.match(data.working,/starting value/);
    return {question:'Which value did you multiply by the second percentage?'};
  }
  if(schema.properties.category) {
    analyses++;
    assert.deepEqual(data.referenceAnswer,key[data.question.number-1].answer);
    assert.equal(data.turns[1].answer,second);
    return {category:'representation',quote:data.question.number===2?text:'This was invented.',
      firstIssue:'The base of the second percentage changed.',explanation:'Find the new value before the second change.',
      repair:'Write the base next to each percentage.',successCheck:'State which base the second percentage uses.',attemptRule:''};
  }
  packs++;
  assert.equal(data.diagnosis.topic,'Percent change with a changing denominator');
  return {concept:'Successive percentages use changing bases.',whereItAppeared:'The second operation applies to the result of the first.',
    steps:[{prompt:'What is the starting amount?',worked:'It can be 100.'},{prompt:'What is the new base?',worked:'Use the result after the first change.'}],
    variations:[15,20,25,30,35].map(percent=>({
      prompt:`Start from 200, add ${percent}%, then reduce by 10%. What is the final amount?`,
      worked:String(200*(1+percent/100)*.9)
    }))};
};
const call=(action,data={})=>mockFeedbackAction({action,paperId,attempt,token,...data},{generate,now,publicKey});
await assert.rejects(call('tutor-list'),e=>e.status===404);
await mockReceiptAction({action:'submit',paperId,attemptId:attempt,token,started:now-60000,finished:now,answers},now,publicKey);
await assert.rejects(call('tutor-list',{token:'invalid'}),e=>e.status===401);
const list=await call('tutor-list');
assert.deepEqual(list.sessions.map(part=>part.map(row=>row.number)),[[2],[6],[7]]);
assert.equal(list.finished,false);
assert.equal(list.sessions[2][0].blank,true);
await assert.rejects(call('tutor-question',{number:1}),e=>e.status===400);
await assert.rejects(call('tutor-solution',{number:2}),e=>e.status===409);
await assert.rejects(call('tutor-advance',{number:2}),e=>e.status===400);
await assert.rejects(call('tutor-answer',{adminToken,number:2,turn:0,answer:text,coverage:'covered',exposure:'no'}),e=>e.status===403);
const first=number=>call('tutor-answer',{number,turn:0,answer:text,coverage:'covered',exposure:'no',working:'I used the starting value.'});
await first(2);
assert.equal((await call('tutor-question',{number:2})).item.turns[0].answer,text);
await first(2);
await call('tutor-advance',{number:2});
await call('tutor-advance',{number:2});
assert.equal(followUps,1);
await assert.rejects(call('tutor-answer',{number:2,turn:0,answer:second}),e=>e.status===409);
await call('tutor-answer',{number:2,turn:1,answer:second});
assert.equal((await call('tutor-advance',{number:2})).item.diagnosis.category,'representation');
assert.equal((await call('tutor-solution',{number:2})).solution.why,key[1].why);
await assert.rejects(call('tutor-pack',{number:2}),e=>e.status===409);
await first(6);
await call('tutor-advance',{number:6});
await call('tutor-answer',{number:6,turn:1,answer:second});
assert.equal((await call('tutor-advance',{number:6})).item.diagnosis.cause,'unclear');
await call('tutor-answer',{number:7,turn:0,answer:'I skipped a topic I have not reached.',coverage:'not-covered',exposure:'unsure'});
assert.equal((await call('tutor-advance',{number:7})).item.diagnosis.cause,'not-yet-covered');
assert.deepEqual([followUps,analyses,packs],[2,2,0]);
const end=await call('tutor-list');
assert.equal(end.finished,true);
assert.deepEqual(end.concepts.map(row=>row.number),[2]);

const {pack}=await call('tutor-pack',{number:2});
assert.equal(pack.variations.length,5);
assert(pack.variations.every(row=>!Object.hasOwn(row,'worked')));
assert.equal(await call('tutor-pack',{number:2}).then(x=>x.pack.variations.length),5);
assert.equal(packs,1);
for(let i=0;i<5;i++){
  const answer='I multiply after finding the new base.';
  const saved=await call('tutor-practice',{number:2,index:i,answer});
  assert.equal(saved.response,answer);
  assert(saved.worked);
}
assert((await call('tutor-pack',{number:2})).pack.variations.every(row=>row.worked&&row.response));
const {attempts}=await call('study');
assert.equal(attempts[0].plan.priorities[0].firstIssue,'The base of the second percentage changed.');
assert.deepEqual(attempts[0].tutorProgress,{diagnosed:3,total:3});
assert.equal(attempts[0].rows[6].coverage,'not-yet-covered');
console.log('Verified authentication, three sessions, saved turns and retries, evidence-grounded diagnosis, five gated variations, and synced plans.');

await call('tutor-practice-check',{number:2,index:0,result:'independent',note:'I identified the new base first.'});
await call('tutor-reaction',{number:2,result:'fits',note:'The follow-up showed which base I used.'});
await call('tutor-retest',{number:2,answer:key[1].answer[0],independent:true});
const learning=(await call('tutor-list')).learning;
assert.equal(learning.confirmed,1);
assert.equal(learning.independentPractice,1);
assert.equal(learning.independentRetests,1);
const checked=(await call('study')).attempts.find(row=>row.attemptId===attempt);
assert.equal(checked.checks['retest-2'].result,'correct');
assert.equal(checked.rows[1].coverage,'covered');
assert.equal((await call('tutor-pack',{number:2})).pack.variations[0].check.result,'independent');

const next=randomUUID(),later=now+2000;
await mockReceiptAction({action:'submit',paperId,attemptId:next,token,started:now,finished:later,answers},later,publicKey);
let sawHistory=false;
const observe=async input=>{
  const data=JSON.parse(input.content[0].text);
  assert.equal(data.earlierCases.length,1);
  assert.equal(data.earlierCases[0].topic,'Percent change with a changing denominator');
  assert.equal(data.earlierCases[0].learnerFeedback,'fits');
  assert.deepEqual(data.earlierCases[0].originalRetest,{correct:true,independent:true});
  assert.equal(data.earlierCases[0].practice.independentPractice,1);
  assert(data.earlierCases[0].usefulCheck.includes('second percentage'));
  sawHistory=true;
  return generate(input);
};
const laterCall=(action,data={})=>mockFeedbackAction({action,paperId,attempt:next,token,...data},{generate:observe,now:later,publicKey});
await laterCall('tutor-answer',{number:2,turn:0,answer:text,coverage:'covered',exposure:'no',working:'I used the starting value.'});
await laterCall('tutor-advance',{number:2});
assert(sawHistory);
await assert.rejects(call('tutor-reaction',{number:2,result:'disagree'}),/what you think/);
await call('tutor-reaction',{number:2,result:'disagree',note:'I knew the base but copied an old value.'});
assert.equal((await call('tutor-list')).learning.challenged,1);
assert.equal((await call('tutor-list')).concepts.length,0);
assert((await call('study')).attempts.find(row=>row.attemptId===attempt).plan.priorities.every(row=>row.cause==='unclear'));
console.log('Verified learner corrections, practice and retest evidence, and use of related history on a later mock.');
const revised=await mockFeedbackAction({action:'tutor-reconsider',paperId,attempt,token,number:2},{now:later,publicKey,
  generate:async ({content})=>{
    const {correction,turns}=JSON.parse(content[0].text);
    assert.equal(correction,'I knew the base but copied an old value.');
    assert.equal(turns.length,2);
    return {category:'execution',quote:'copied an old value',firstIssue:'The value was copied from the previous line.',
      explanation:'The learner clarified that the rule was known.',repair:'Label the intermediate result before copying it.',
      successCheck:'Trace the copied value to its source.',attemptRule:''};
  }});
assert.equal(revised.item.diagnosis.category,'execution');
assert.equal(revised.item.diagnosis.evidence,'Later learner clarification: copied an old value');
assert.equal(revised.item.reconsidered,true);
assert.equal(revised.item.retest,null);
assert.equal((await call('tutor-pack',{number:2})).pack.variations.filter(row=>row.response).length,0);
assert.equal(packs,2);

const restored=await mockReceiptAction({action:'restore',paperId,attemptId:attempt,token},later,publicKey);
assert.equal(restored.attempt.id,attempt);
assert.equal((await mockReceiptAction({action:'restore',paperId,token},later,publicKey)).attempt.id,next);
console.log('Verified reconsideration replaces the active hypothesis, refreshes practice, and preserves exact attempt routing.');
