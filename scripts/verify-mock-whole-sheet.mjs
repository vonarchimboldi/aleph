import assert from "node:assert/strict";
import {generateKeyPairSync,randomUUID} from "node:crypto";
import {mockReceiptAction} from "../api/_mock-receipts.js";
import {mockFeedbackAction} from "../api/_mock-feedback.js";
import {mintStudyAdminToken} from "./study-admin.mjs";
import {paper} from "../mock-prep/mock-02/paper.mjs";
import {parseSheet,sheetAnswers} from "../mock-prep/answer-sheet.mjs";
import {freeze,newMock,readBackup} from "../mock-prep/model.mjs";
import {createWorkingFile,importWorkingFiles,exportWorkingFiles} from "../mock-prep/working.mjs";

assert.deepEqual(parseSheet("1 B\nQ14: D C A\nQ18. 12\n3 blank",paper),{1:"B",3:"",14:"ACD",18:"12"});
assert.throws(()=>parseSheet("1 B\n1 C",paper),/only once/);
assert.throws(()=>parseSheet("1 ABD",paper),/response format/);
const extracted=sheetAnswers([
  {number:1,readability:"clear",answer:"B"},
  {number:1,readability:"clear",answer:"A"},
  {number:18,readability:"partial",answer:"22"},
  {number:14,readability:"clear",answer:"D, C, A"}
],paper);
assert.deepEqual(extracted,{answers:"14 ACD",count:1,conflicts:[1]});

process.env.ALEPH_DIAGNOSTIC_MEMORY="1";
for(const key of ["KV_REST_API_URL","UPSTASH_REDIS_REST_URL","aleph_KV_REST_API_URL"]) assert(!process.env[key]);
const now=Date.now(),{privateKey,publicKey}=generateKeyPairSync("ed25519");
const paperId="gate-da-mock-02", attempt=randomUUID();
const adminToken=mintStudyAdminToken(privateKey,"user-priyanka",now);
const request=(input,session)=>mockReceiptAction({paperId,...input},now,publicKey,session);
const url=(await request({action:"browser-link",adminToken})).url;
const {session}=await request({action:"browser-connect",code:url.split("=")[1],nonce:"1".repeat(64)});
await assert.rejects(request({action:"sheet-submit",attemptId:attempt,finished:now,answers:{1:["B"]}}),e=>e.status===401);
const result=await request({action:"sheet-submit",attemptId:attempt,finished:now,answers:{1:["B"],2:["A"],18:"12"}},session.token);
assert.equal(result.attemptId,attempt);
await request({action:"sheet-submit",attemptId:attempt,finished:now,answers:{1:["B"],2:["A"],18:"12"}},session.token);
const {receipts}=await request({action:"list",adminToken});
assert.equal(receipts.length,1);
assert.equal(receipts[0].source,"answer-sheet");
assert.equal(receipts[0].answered,3);
assert.equal(receipts[0].scoreThirds,5);
assert.equal((await request({action:"restore"},session.token)).attempt,null);
const {observations}=await mockFeedbackAction({paperId,attempt,action:"tile",questions:[1,2,18],sheet:true,
  source:"Whole sheet · page 2",image:"data:image/jpeg;base64,/9j/2Q=="},
  {now,publicKey,browserSession:session.token,generate:async({content})=>{
    assert.equal(JSON.parse(content[0].text).sheet,true);
    return {observations:[{question:18,readability:"clear",working:"3x² at x=−2",finalAnswer:"12"}]};
  }});
assert.equal(observations[0].finalAnswer,"12");

const mock=newMock({title:"Mock 2",provider:"Aleph",date:"2026-12-14",count:65},attempt);
mock.paper=paperId;
mock.sheetOnly=true;
mock.examReflection="I lost time checking negative marking.";
mock.rows.forEach(row=>Object.assign(row,{subject:"General Aptitude",topic:"Example",action:"skipped",timing:"unknown"}));
Object.assign(mock.rows[0],{answer:"B",action:"answered",confidence:"not-recorded"});
const snapshot=freeze(mock);
assert.equal(readBackup({version:1,mocks:[snapshot]})[0].rows[0].confidence,"not-recorded");
const file=await createWorkingFile(attempt,new File(["%PDF-1.7\nsynthetic"],"answer-sheet.pdf"),paper.map(q=>q.number),true);
const [restored]=await importWorkingFiles(await exportWorkingFiles([file]),[snapshot]);
assert(restored.wholeSheet&&restored.questions.length===65);
console.log("Verified batch parsing, uncertain scans, full-sheet attachment, one-step reflection, and authenticated answer-sheet scoring.");
