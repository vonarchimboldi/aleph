import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash, generateKeyPairSync, randomUUID} from 'node:crypto';
import {mockReceiptAction, timedMockCompletions} from '../api/_mock-receipts.js';
import {mockFeedbackAction} from '../api/_mock-feedback.js';
import {mockSevenKey} from '../api/_mock-seven-key.js';
import {gradeQuestion,durationMs} from '../mock-prep/mock-01/scoring.mjs';
import {forecastPrepared} from '../mock-prep/forecast-release.js';
import {paper} from '../mock-prep/mock-07/paper.mjs';
import {key} from '../mock-prep/mock-07/key.mjs';
import {tags} from '../mock-prep/mock-07/tags.js';
import {mintStudyAdminToken} from './study-admin.mjs';

const choices = [...'ABCD'];
const marksBySubject = {};
const formatCounts = {MCQ:0,MSQ:0,NAT:0};
const fullAnswers = {};
const blueprint = [];
assert.equal(durationMs,180*60*1000);
assert.equal(paper.length,65);
assert.equal(key.length,65);
assert.equal(tags.length,65);
assert.deepEqual(mockSevenKey,paper.map((q,i)=>[q.type,q.marks,key[i].answer]));

for (const [index,q] of paper.entries()) {
  const number=index+1;
  const {answer,why}=key[index];
  assert.equal(q.number,number);
  assert.equal(key[index].number,number);
  assert.equal(tags[index].number,number);
  assert.equal(q.marks,number<=5||(number>=11&&number<=35)?1:2);
  assert.equal(tags[index].subject==='General Aptitude',number<=10);
  assert(q.prompt.trim() && why.trim() && tags[index].skill.trim());
  const {type,marks}=q;
  const {subject,skill}=tags[index];
  marksBySubject[subject]=(marksBySubject[subject]??0)+marks;
  formatCounts[type]++;
  blueprint.push({number,type,marks,subject,skill});
  if (type==='NAT') {
    assert.equal(q.options,undefined);
    assert(Number.isFinite(answer[0]));
    assert.equal(answer[0],answer[1]);
    assert.match(q.prompt,/exact (integer|terminating decimal)/);
    fullAnswers[number]=String(answer[0]);
    assert.equal(gradeQuestion(q,answer,String(answer[0]+.001)).thirds,0);
    assert.equal(gradeQuestion(q,answer,String(answer[0]-.001)).thirds,0);
    assert.equal(gradeQuestion(q,answer,'1/2').thirds,0);
  } else {
    assert.equal(new Set(q.options.map(text=>text.trim())).size,4);
    assert(q.options.every(text=>text.trim()));
    assert(answer.every(letter=>choices.includes(letter)));
    assert.equal(new Set(answer).size,answer.length);
    assert(type==='MCQ' ? answer.length===1 : answer.length>=2);
    fullAnswers[number]=answer;
    for(let bits=0;bits<16;bits++) {
      const selected=choices.filter((_,i)=>bits&(1<<i));
      if(type==='MCQ'&&selected.length>1) continue;
      const exact=selected.length===answer.length&&selected.every(letter=>answer.includes(letter));
      const expected=exact?marks*3:selected.length&&type==='MCQ'?-marks:0;
      assert.equal(gradeQuestion(q,answer,selected).thirds,expected);
    }
  }
  assert.equal(gradeQuestion(q,answer).thirds,0);
  assert.equal(gradeQuestion(q,answer,fullAnswers[number]).thirds,marks*3);
}
assert.deepEqual(formatCounts,{MCQ:35,MSQ:15,NAT:15});
assert.deepEqual(marksBySubject,{'General Aptitude':15,'Probability and Statistics':18,'Programming and DSA':16,
  'Linear Algebra':10,DBMS:14,'Machine Learning':14,AI:7,'Calculus and Optimization':6});

const release=JSON.parse(await readFile(new URL('../mock-prep/catalog.json',import.meta.url),'utf8'))
  .find(entry=>entry.id==='gate-da-mock-07');
assert.equal(release.paper.href,'/mock-prep/mock-07/index.html');
if (release.paper.publishedAt) {
  assert(forecastPrepared(release));
  const {paper}=release;
  if (paper.review.mode==='timed-practice') {
    const revisionId='0'.repeat(64);
    const prepared=change=>forecastPrepared({...release,paper:{...paper,review:{...paper.review,...change}}});
    for (const change of [{verdict:'accept'},{mode:undefined},{timingStatus:'complete'},{firstPassMinutes:155},
      {protocol:'partial'},{verified:64},{evidenceHash:'0'.repeat(64)}]) assert(!prepared(change));
    assert(!forecastPrepared({...release,id:'gate-da-mock-06'}));
    assert(!forecastPrepared({...release,id:'gate-da-mock-08'}));
    assert(!forecastPrepared({...release,paper:{...paper,forecastRevision:revisionId,review:{...paper.review,revisionId}}}));
  }
} else assert(!forecastPrepared(release));
assert.deepEqual(paper.filter(q=>q.number>=11 && q.number<=35).reduce((m,q)=>{m[q.type]++;return m},{MCQ:0,MSQ:0,NAT:0}),{MCQ:13,MSQ:6,NAT:6});
const prompts = new Set();
for (const n of ['01','02','03','04','05','06','07']) {
  const {paper:form}=await import('../mock-prep/mock-'+n+'/paper.mjs');
  for(const q of form){
    const stem=q.prompt.toLowerCase().replace(/\s+/g,' ').trim();
    assert(!prompts.has(stem),'Repeated stem in mock '+n+' Q'+q.number);
    prompts.add(stem);
  }
}
for(const name of ['KV_REST_API_URL','UPSTASH_REDIS_REST_URL','aleph_KV_REST_API_URL']) assert(!process.env[name]);
process.env.ALEPH_DIAGNOSTIC_MEMORY='1';
const {privateKey,publicKey}=generateKeyPairSync('ed25519');
const now=Date.parse('2026-12-30T22:00:00Z');
const learner='user-priyanka', paperId='gate-da-mock-07';
const adminToken=mintStudyAdminToken(privateKey,learner,now);
const revisionId=createHash('sha256').update(JSON.stringify({paper,key,blueprint})).digest('hex');
const forecastRequest={action:'forecast-freeze',paperId,revisionId,blueprint,adminToken};
const {forecast}=await mockFeedbackAction(forecastRequest,{now,publicKey});
assert.equal(forecast.target,80);
assert.equal(forecast.revisionId,revisionId);
assert.deepEqual(await mockFeedbackAction({action:'forecast-available',paperId,revisionId},{now,publicKey}),{ready:true,gradingRevision:createHash('sha256').update(JSON.stringify(mockSevenKey)).digest('hex')});

const request=input=>mockReceiptAction({paperId,...input},now+3000,publicKey);
const {url}=await request({action:'link',adminToken});
const token=new URL(url,'https://aleph-alpha.io').hash.slice('#sync='.length);
const attemptId=randomUUID();
const receiptInput={action:'submit',token,attemptId,started:now+1000,finished:now+2000,answers:fullAnswers,forecastRevision:revisionId};
assert.deepEqual(await request(receiptInput),await request(receiptInput));
const {receipts}=await request({action:'list',adminToken});
assert.equal(receipts.length,1);
assert.equal(receipts[0].scoreThirds,300);
assert.equal(receipts[0].answered,65);
const {attempt}=await request({action:'restore',token});
assert.equal(attempt.forecastRevision,revisionId);
assert.deepEqual(attempt.answers,fullAnswers);
assert((await timedMockCompletions(learner)).some(item=>item.materialId===paperId+'-timed-sitting'));
const feedback=(action,extra={})=>mockFeedbackAction({action,token,paperId,attempt:attemptId,...extra},
  {now:now+3000,publicKey});
const {attempts}=await feedback('study');
assert.deepEqual(attempts[0].rows.map(row=>row.subject),tags.map(tag=>tag.subject));
assert.equal((await feedback('tutor-list')).sessions.flat().length,0);
await assert.rejects(mockFeedbackAction({...forecastRequest,revisionId:'f'.repeat(64)},{now:now+3000,publicKey}),
  /cannot be forecast retrospectively/);
console.log('Verified 65 matching key records, scoring, forecast matching, score sync, restore, and Mock 7 study and tutor routing.');
