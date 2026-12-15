import assert from 'node:assert/strict';
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {mockFeedbackAction} from '../api/_mock-feedback.js';
import {mockReceiptAction} from '../api/_mock-receipts.js';
import {mintStudyAdminToken} from './study-admin.mjs';
import {tilesFor} from '../mock-prep/feedback-images.mjs';
import {repairPriorities} from '../mock-prep/feedback.mjs';
import {createWorkingFile,exportWorkingFiles,importWorkingFiles} from '../mock-prep/working.mjs';
import {mergeMockEvidence,preparedness} from '../mock-prep/preparedness-model.mjs';

for(const key of ['KV_REST_API_URL','UPSTASH_REDIS_REST_URL','aleph_KV_REST_API_URL']) assert(!process.env[key]);
process.env.ALEPH_DIAGNOSTIC_MEMORY='1';
const now=Date.now(), {privateKey,publicKey}=generateKeyPairSync('ed25519');
const adminToken=mintStudyAdminToken(privateKey,'user-priyanka',now);
const paperId='gate-da-mock-02',attempt=randomUUID();
const {url}=await mockReceiptAction({action:'link',paperId,adminToken},now,publicKey);
const token=url.split('#sync=')[1];
let modelCalls=0;
const generate=async({schema,content})=>{
  modelCalls++;
  if(schema.properties.observations) {
    assert.equal(content[1].type,'input_image');
    return {observations:[{question:2,readability:'clear',working:'I wrote 60−40=10.'}]};
  }
  if(schema.properties.firstFailure) {
    const received=JSON.parse(content[0].text);
    assert.equal(received.lockedSelfReport.note,'I subtracted the original counts.');
    assert(received.screenshotEvidence.includes('60−40=10'));
    assert.deepEqual(received.referenceAnswer,['C']);
    return {setup:'sound',firstFailure:'arithmetic',setupCheck:'The intended subtraction is valid.',arithmeticCheck:'60−40=20.',evidence:'Screenshot 1 shows 60−40=10.',firstIssue:'The subtraction is off by ten.',
      explanation:'You set up the comparison correctly.',repair:'Check the subtraction with addition.',
      successCheck:'Explain why 40+20=60.',attemptRule:''};
  }
  return {summary:'Retained learner trace.'};
};
const call=(action,payload={},options={})=>mockFeedbackAction({action,paperId,attempt,token,...payload},{generate,now,publicKey,...options});
await assert.rejects(call('get',{token:'bad'}),/Connect this browser to Aleph/);
await assert.rejects(call('get',{paperId:'gate-da-mock-01'}),/private mock link/);
assert.equal((await call('check')).ready,true);
const tile={questions:[2],image:'data:image/jpeg;base64,/9j/2Q==',source:'Screenshot 1, piece 1'};
const {observations}=await call('tile',tile);
assert.equal(observations[0].working,'I wrote 60−40=10.');
await call('tile',tile);
assert.equal(modelCalls,1);
assert.equal((await call('combine',{number:2,summary:'step 1',extra:'step 2'})).summary,'Retained learner trace.');
const {diagnosis}=await call('diagnose',{number:2,reflection:{action:'answered',answer:'A',note:'I subtracted the original counts.'},
  evidence:'Screenshot 1, piece 1: '+observations[0].working});
assert.equal(diagnosis.cause,'calculation');
assert.equal(diagnosis.earned,-1/3);
assert.equal(modelCalls,3);
const skipped=(await call('diagnose',{number:3,reflection:{action:'skipped'},unreadable:true})).diagnosis;
assert.equal(skipped.cause,'unclear');
assert.match(skipped.evidence,/could not be read/);
assert.equal(modelCalls,3);
const notCovered=(await call('diagnose',{number:3,reflection:{action:'skipped',coverage:'not-yet-covered'}})).diagnosis;
assert.equal(notCovered.cause,'not-yet-covered');
const rows=[{...diagnosis,topic:'Ratios',subject:'General Aptitude'},skipped];
const {report}=await call('save',{rows});
assert.equal(repairPriorities(report.rows)[0].topic,'Ratios');
assert.equal((await call('get',{token:undefined,adminToken})).report.rows[0].cause,'calculation');
assert.equal((await call('save',{rows},{now:now+4000})).report.generatedAt,report.generatedAt);
assert.equal((await call('get',{attempt:randomUUID()})).report,null);
assert(!JSON.stringify(report).includes(tile.image));

await mockReceiptAction({action:'submit',paperId,token,attemptId:attempt,started:now-60000,finished:now,
  answers:{1:['B'],2:['A'],3:['B']}},now,publicKey);
const study=payload=>call('study',payload);
await assert.rejects(study({token:undefined}),{status:401});
const [first]= (await study()).attempts;
assert.equal(first.rows.length,65);
assert.equal(first.rows[1].earned,-1/3);
assert.equal(first.rows[1].answered,true);
assert.equal(first.rows[3].answered,false);
assert.equal(first.rows[1].topic,'Ratios and percentages');
assert(Math.abs(first.scoreThirds/3-first.rows.reduce((sum,row)=>sum+row.earned,0))<1e-8);
assert(!Object.hasOwn(first.rows[1],'answer'));
assert.equal(first.plan.priorities[0].cause,'calculation');
assert.equal(first.plan.priorities[0].repair,'Check the subtraction with addition.');
assert.deepEqual(first.plan.priorities[0].practice,{year:2024,questions:[5,8],related:false});
assert(first.plan.priorities.every(task=>task.questions.every(number=>number===2||number===3)));
assert.deepEqual(first.plan.retest.map(task=>task.number),[2,3]);
assert.equal(first.plan.feedbackAt,report.generatedAt);
const check=(task,result,note='',options={})=>call('save-check',{task,result,note,...options});
await assert.rejects(check('practice-65','correct'),/task in this mock/);
await assert.rejects(check('retest-2','correct','',{adminToken}),{status:403});
await Promise.all([
  check('practice-2','correct','Checked with addition.'),
  check('retest-2','retry')
]);
const [savedStudy]=(await study({token:undefined,adminToken})).attempts;
assert.equal(savedStudy.checks['practice-2'].result,'correct');
assert.equal(savedStudy.checks['retest-2'].result,'retry');
const [only]=mergeMockEvidence([{id:attempt}], [{...savedStudy,title:'Synthetic Mock 2'}]);
const subject=preparedness([only]).result.find(group=>group.subject==='General Aptitude');
assert.equal(subject.baseline.count,10);
assert(subject.repairs.some(task=>task.check?.result==='correct'));
assert.equal(subject.overall.earned,first.rows.slice(0,10).reduce((sum,row)=>sum+row.earned,0));

const pieces=[...tilesFor(2400,5000)];
assert(pieces.length>10);
assert(pieces.every(piece=>piece.width<=1152&&piece.height<=1152));
assert.equal(Math.max(...pieces.map(piece=>piece.y+piece.height)),5000);
assert.equal(Math.max(...pieces.map(piece=>piece.x+piece.width)),2400);
const prefix=new Uint8Array([137,80,78,71,13,10,26,10]);
const large=new File([prefix,new Uint8Array(21*1024*1024)],'screenshot.png');
const mock={id:'large-screenshot',rows:Array(65)};
const file=await createWorkingFile(mock.id,large,[2]);
assert.equal(file.blob.size,large.size);
const [restored]=await importWorkingFiles(await exportWorkingFiles([file]),[mock]);
assert.equal(restored.blob.size,large.size);
console.log('Verified uncapped image intake and bundle, tiled reading, access checks, locked reflection plus image diagnosis, idempotent report and prioritized repair.');
console.log('Verified synced subject marks, generated practice and retest, private access, and concurrent checks feeding preparedness.');
