import assert from 'node:assert/strict';
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {mockFourRepairSets as sets} from '../api/_mock04-repair-bank.js';
import {mockFeedbackAction} from '../api/_mock-feedback.js';
import {gradePracticeResponse,mockReceiptAction} from '../api/_mock-receipts.js';
import {paper} from '../mock-prep/mock-04/paper.mjs';
import {key} from '../mock-prep/mock-04/key.mjs';
import {mintStudyAdminToken} from './study-admin.mjs';

const anchors=sets.flatMap(set=>set.anchors);
assert.deepEqual(anchors,[45,57,62,36,41,43,50]);
assert.deepEqual(sets.map(set=>set.day),[2,2,3,4,4,4,4]);
const questions=sets.flatMap(set=>set.questions);
assert.equal(new Set(questions.map(q=>q.id)).size,35);
for(const set of sets) {
  assert.equal(set.questions.length,5);
  assert.deepEqual(new Set(set.questions.map(q=>q.type)),new Set(['MCQ','MSQ','NAT']));
  assert(set.first && set.firstAnswer && set.idea && set.references.length);
}
for(const q of questions) {
  assert(q.prompt && q.hint && q.why);
  if(q.options) assert.equal(new Set(q.options).size,4);
  const answer=q.type==='NAT'?String(q.answer[0]):q.answer;
  assert(gradePracticeResponse(q,answer).correct,q.id);
}
function check(id,expected) {
  assert.deepEqual(questions.find(q=>q.id===id).answer,typeof expected==='number'?[expected,expected]:[...expected],id);
}
function weightedGini(groups) {
  const mass=groups.reduce((total,[p,n])=>total+p+n,0);
  return groups.reduce((total,[p,n])=>total+2*p*n/(p+n),0)/mass;
}
check('weighted-split-warm',weightedGini([[2,0],[1,3]]));
check('same-split-new-weight',Math.round(15*weightedGini([[4,0],[2,3]])));
assert.equal(weightedGini([[1,4],[3,0]]),.2);
assert.equal(weightedGini([[2,2],[2,2]]),.5);
check('weighted-split-reverse-cue','A');

function auc(positive,negative) {
  return positive.reduce((wins,p)=>wins+negative.reduce((count,n)=>count+(p>n?1:p===n?.5:0),0),0)/
    (positive.length*negative.length);
}
function merges(a,b) {
  if(!a.length||!b.length) return [[...a,...b]];
  return [...merges(a.slice(1),b).map(list=>[a[0],...list]),...merges(a,b.slice(1)).map(list=>[b[0],...list])];
}
function pooledAuc(labels) {
  const scores=labels.map((_,i)=>labels.length-i);
  return auc(scores.filter((_,i)=>labels[i]==='P'),scores.filter((_,i)=>labels[i]==='N'));
}
check('auc-ties',auc([.9,.4],[.6,.4]));
check('auc-max-two-extreme-negatives',Math.max(...merges([...'NPP'],[...'NPP']).map(pooledAuc)));
assert.equal(Math.min(...merges([...'PN'],[...'PN']).map(pooledAuc)),.75);
check('auc-min-with-positive-first','C');
check('pca-off-axis-variance',(6+2*(1**2+1**2))/(12+2*(1**2+1**2)));
const leadingVariance=4*4;
check('find-scatter-pair-coordinate',(leadingVariance-4)/2-1);
assert.equal((4+2*(5+1))/(8+2*(5+1)),.8);

const outcomes=[0,1,2];
const triples=outcomes.flatMap(x=>outcomes.flatMap(y=>outcomes.map(z=>[x,y,z])));
check('conditioned-three-draws',triples.filter(x=>Math.min(...x)===0&&Math.max(...x)===2).length);
const minOne=[0,1,2,3].flatMap(x=>[0,1,2,3].map(y=>[x,y])).filter(x=>Math.min(...x)===1);
check('reverse-condition-on-min',minOne.reduce((sum,xy)=>sum+Math.max(...xy),0)/minOne.length);
check('waiting-with-self-loops',1/.5+1/.25);
const expectedFromEmpty=6;
const afterHead=1+expectedFromEmpty/2;
assert.equal(1+(expectedFromEmpty+afterHead)/2,expectedFromEmpty);
check('two-heads-first-step',expectedFromEmpty);
const f=x=>x**3-6*x**2+9*x;
const critical=[0,1,3,4];
const max=Math.max(...critical.map(f));
check('stationary-and-endpoint-tie',critical.filter(x=>f(x)===max).reduce((sum,x)=>sum+x,0));
assert.equal(2*(2*2-6*2+8),0);
check('endpoint-changes-touch','C');
const hPairs=Array.from({length:6},(_,a)=>Array.from({length:8},(_,b)=>[a,b])).flat();
check('astar-count-tied-priorities',hPairs.filter(([a,b])=>4+a<=1+b).length);
check('astar-returned-costs','C');

for(const name of ['KV_REST_API_URL','UPSTASH_REDIS_REST_URL','aleph_KV_REST_API_URL']) assert(!process.env[name]);
process.env.ALEPH_DIAGNOSTIC_MEMORY='1';
const now=Date.now(),paperId='gate-da-mock-04',attempt=randomUUID();
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
const adminToken=mintStudyAdminToken(privateKey,'user-priyanka',now);
const {url}=await mockReceiptAction({action:'link',paperId,adminToken},now,publicKey);
const token=new URL(url,'https://aleph-alpha.io').hash.slice('#sync='.length);
const answers=Object.fromEntries(paper.map((q,i)=>[q.number,q.type==='NAT'?String(key[i].answer[0]):key[i].answer]));
for(const number of anchors) delete answers[number];
await mockReceiptAction({action:'submit',paperId,token,attemptId:attempt,started:now-1000,finished:now-200,answers},now,publicKey);

const firstStep='I compared the counts before applying any weights.';
const generate=async ({schema})=>schema.properties.question?{question:'Which denominator did you use?'}:{
  quote:firstStep,category:'strategy',firstIssue:'Used raw counts',explanation:'Check weighted masses',
  repair:'Recompute both ratios',successCheck:'Explain both denominators',attemptRule:''
};
const call=(action,data={})=>mockFeedbackAction({action,paperId,attempt,token,...data},{now,publicKey,generate});
const initial=await call('curated-view');
assert.equal(initial.sets.length,7);
assert(initial.sets.every(s=>!s.ready&&!s.questions&&!s.firstAnswer));
assert.deepEqual((await call('tutor-list')).sessions.map(day=>day.map(q=>q.number)),[[45,57,62],[36,41],[43,50]]);
const mentorSet=(await call('curated-view',{adminToken})).sets[0];
assert.deepEqual(mentorSet.anchors,[{number:45,done:false,blank:true}]);
assert.equal(mentorSet.questions[0].mentorGuide.answer[0],.25);

const set='weighted-splits',question='weighted-split-warm';
await assert.rejects(call('curated-hint',{set,question}),error=>error.status===409);
await call('tutor-answer',{number:45,turn:0,answer:firstStep,coverage:'covered',exposure:'no'});
await call('tutor-advance',{number:45});
await call('tutor-answer',{number:45,turn:1,answer:'I divided by the count of rows in each child.'});
await call('tutor-advance',{number:45});
const next=await call('curated-view');
assert(next.sets[0].ready && next.sets[0].firstAnswer);
assert.deepEqual(next.sets[0].anchors,[{number:45,done:true,blank:true}]);
assert(next.sets.slice(1).every(s=>!s.ready&&!s.questions));
assert(next.sets[0].questions.every(q=>!q.answer&&!q.hint&&!q.why));
await assert.rejects(call('curated-answer',{set,question,response:'.25',work:'first step',withHelp:false,adminToken}),
  error=>error.status===403);
const {item}=await call('curated-answer',{set,question,response:'.25',work:'Pure child, then multiply by 4/6.',withHelp:false});
assert(item.submission.correct && !item.submission.assisted);
assert(item.why && item.answer);
const {attempts}=await call('study');
assert.deepEqual(attempts[0].curatedPractice.map(r=>[r.id,r.attempted,r.independent]),[[set,1,1]]);
assert.equal(attempts[0].tutorProgress.diagnosed,1);

const second=randomUUID();
await mockReceiptAction({action:'submit',paperId,token,attemptId:second,started:now-1000,finished:now-100,
  answers:{45:key[44].answer}},now,publicKey);
assert(!(await call('curated-view',{attempt:second})).sets.some(s=>s.id===set));
await assert.rejects(call('curated-hint',{attempt:second,set,question}),error=>error.status===404);
console.log('Verified 35 variations, numerical replays, the original-question unlock, per-attempt storage and preparedness evidence.');
