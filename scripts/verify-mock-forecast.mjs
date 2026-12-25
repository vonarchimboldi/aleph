import assert from 'node:assert/strict';
import {randomUUID,generateKeyPairSync} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {mockFeedbackAction} from '../api/_mock-feedback.js';
import {mockReceiptAction} from '../api/_mock-receipts.js';
import {mockReleaseNotices} from '../api/_mock-test-notices.js';
import {mintStudyAdminToken} from './study-admin.mjs';
import {paper} from '../mock-prep/mock-03/paper.mjs';
import {tags} from '../mock-prep/mock-03/tags.js';
import {key} from '../mock-prep/mock-03/key.mjs';
import {evaluateForecast,expectedMarks,projectScore,repairHeadroom,scoreTarget} from '../mock-prep/forecast-model.js';
import {forecastPrepared,requiresForecast} from '../mock-prep/forecast-release.js';
import {buildRepairPlan} from '../mock-prep/repair-plan.js';

const near=(actual,expected)=>assert(Math.abs(actual-expected)<1e-8);
near(expectedMarks({type:'MCQ',marks:2},.75,.5),.5);
near(expectedMarks({type:'MSQ',marks:2},.75,.5),.75);
near(expectedMarks({type:'MCQ',marks:2},1,0),-2/3);
assert.equal(expectedMarks({type:'MCQ',marks:2},0,1),0);
const blueprint=paper.map((q,i)=>({number:q.number,marks:q.marks,type:q.type,subject:tags[i].subject,skill:tags[i].skill}));
const base=projectScore(blueprint,[],{runs:400});
near(base.subjects.reduce((total,row)=>total+row.expected,0),base.expected);
assert.equal(base.target,80);
assert.equal(scoreTarget,80);
assert(base.interval[1]>base.expected&&base.interval[0]<base.expected);
assert.deepEqual(base,projectScore(blueprint,[],{runs:400}));
const perfect=blueprint.map(q=>({...q,possible:q.marks,earned:q.marks,answered:true}));
const attemptedWrong=perfect.map(q=>({...q,earned:q.type==='MCQ'?-q.marks/3:0}));
const skipped=perfect.map(q=>({...q,earned:0,answered:false}));
const good=projectScore(blueprint,[...perfect,...perfect],{runs:400});
const wrong=projectScore(blueprint,attemptedWrong,{runs:0});
const blank=projectScore(blueprint,skipped,{runs:0});
assert(good.expected>base.expected);
assert(wrong.items[0].pc<base.items[0].pc);
assert(blank.items[0].pa<base.items[0].pa);
near(blank.items[0].pc,base.items[0].pc);
assert(repairHeadroom(wrong,blueprint[0].subject,blueprint[0].skill).marks>
  repairHeadroom(good,blueprint[0].subject,blueprint[0].skill).marks);
const repair=buildRepairPlan(attemptedWrong.map(q=>({...q,topic:q.skill})),{rows:[{
  number:1,cause:'concept',firstIssue:'A wrong reading',repair:'Check the wording',successCheck:'Explain the phrase'
}]},wrong);
assert.equal(repair.priorities[0].headroom.scope,'related items');
assert.equal(repair.scoreTarget,80);

const actual=perfect.map((q,i)=>i===1?{...q,earned:-1/3}:q);
const forecast={...base,revisionId:'a'.repeat(64),frozenAt:10000};
const record={source:'timed',forecastRevision:forecast.revisionId,started:11000,scoreThirds:296,rows:actual};
near(evaluateForecast(forecast,record).error,296/3-base.expected);
assert.equal(evaluateForecast(forecast,{...record,started:9999}),null);
assert.equal(evaluateForecast(forecast,{...record,source:'answer-sheet'}),null);
assert.equal(evaluateForecast(forecast,{...record,forecastRevision:'b'.repeat(64)}),null);
assert.equal(evaluateForecast(forecast,record).items[1].outcome,'wrong');
assert.equal(evaluateForecast(forecast,record).subjects[0].actualCorrect,9);

const id='gate-da-mock-99',legacy='gate-da-mock-03';
const now=Date.parse('2026-12-19T18:00:00Z');
const revisionId='1'.repeat(64),stamp={review:{protocol:'blind-v1',verdict:'accept',verified:65,firstPassMinutes:155,revisionId,evidenceHash:'e'.repeat(64)},forecastRevision:revisionId,forecastPreparedAt:new Date(now).toISOString()};
assert(requiresForecast(id));
assert(!requiresForecast(legacy));
assert(!forecastPrepared({id,paper:{publishedAt:new Date(now).toISOString()}}));
assert(forecastPrepared({id,paper:{...stamp,publishedAt:new Date(now).toISOString()}}));
for(const change of [{verdict:'revise'},{revisionId:'2'.repeat(64)},{verified:64},{firstPassMinutes:161},{evidenceHash:null}]){
  assert(!forecastPrepared({id,paper:{...stamp,publishedAt:new Date(now).toISOString(),review:{...stamp.review,...change}}}));
}
assert(!forecastPrepared({id,paper:{...stamp,review:null,publishedAt:new Date(now).toISOString()}}));
assert(!forecastPrepared({id,paper:{...stamp,publishedAt:new Date(now-1000).toISOString()}}));

for(const name of ['KV_REST_API_URL','UPSTASH_REDIS_REST_URL','aleph_KV_REST_API_URL']) assert(!process.env[name]);
process.env.ALEPH_DIAGNOSTIC_MEMORY='1';
const {publicKey,privateKey}=generateKeyPairSync('ed25519');
const adminToken=mintStudyAdminToken(privateKey,'user-priyanka',now);
const call=(input)=>mockFeedbackAction(input,{now,publicKey});
const freeze={action:'forecast-freeze',paperId:id,revisionId,blueprint,adminToken};
await assert.rejects(call({...freeze,adminToken:null}),e=>e.status===403);
await assert.rejects(call({...freeze,paperId:legacy}),/cannot be backfilled/);
await assert.rejects(call({...freeze,blueprint:blueprint.slice(1)}),/65-question/);
const [saved,duplicate]=await Promise.all([call(freeze),call(freeze)]);
assert.deepEqual(saved,duplicate);
assert.equal(saved.forecast.expected,base.expected);
assert.equal(saved.forecast.evidence.questions,0);
const second=await call({...freeze,revisionId:'2'.repeat(64)});
assert.equal(second.forecast.revisionId,'2'.repeat(64));
assert.equal((await call(freeze)).forecast.revisionId,revisionId);
await assert.rejects(call({...freeze,blueprint:blueprint.map((q,i)=>i? q:{...q,skill:'A changed skill'})}),e=>e.status===409);
assert.deepEqual(await call({action:'forecast-available',paperId:id,revisionId}),{ready:false});
const {url}=await mockReceiptAction({action:'link',paperId:legacy,adminToken},now,publicKey);
const token=url.split('#sync=')[1];
const answers=Object.fromEntries(paper.map((q,i)=>[q.number,q.type==='NAT'?String(key[i].answer[0]):key[i].answer]));
await mockReceiptAction({action:'submit',paperId:legacy,attemptId:randomUUID(),token,started:now-120000,finished:now-1000,answers},now,publicKey);
const data=await call({action:'forecast-overview',paperId:legacy,token});
assert(data.projection.expected>base.expected);
assert(Number.isFinite(data.examProjection.expected));
assert.deepEqual(data.examProjection.years.map(row=>row.year),[2024,2025,2026]);
assert(data.examProjection.interval[0]<data.examProjection.interval[1]);
assert.equal(data.examProjection.expected,data.examProjection.years.reduce((sum,y)=>sum+y.expected,0)/3);
assert.equal(saved.forecast.examAtFreeze,null);
assert.equal(data.evidence.mocks,1);
assert.deepEqual(data.unpaired,[legacy]);
assert.equal(data.calibration.count,0);
assert((await mockReleaseNotices('user-priyanka',now)).every(n=>!n.href.includes(id)));
const catalog=JSON.parse(await readFile(new URL('../mock-prep/catalog.json',import.meta.url),'utf8'));
assert(catalog.filter(entry=>entry.paper?.publishedAt).every(forecastPrepared));
console.log('Verified GATE scoring, stable uncertainty, evidence updates, immutable revision forecasts, pre-sitting matching, and repair ranking.');

// When the next form is prepared, both estimates must use only the ledger as of that freeze.
const future='gate-da-mock-98';
const secondForm=await call({...freeze,paperId:future,revisionId:'d'.repeat(64)});
assert.deepEqual(secondForm.forecast.examAtFreeze,data.examProjection);
assert.equal((await call(freeze)).forecast.examAtFreeze,null);
