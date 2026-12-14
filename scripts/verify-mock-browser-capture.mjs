import assert from 'node:assert/strict';
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {mockReceiptAction} from '../api/_mock-receipts.js';
import {browserCookie,readBrowserCookie} from '../api/_mock-browser.js';
import {mockFeedbackAction} from '../api/_mock-feedback.js';
import {mintStudyAdminToken} from './study-admin.mjs';
import {attemptKey,syncSavedMocks} from '../mock-prep/capture.mjs';

for(const key of ['KV_REST_API_URL','UPSTASH_REDIS_REST_URL','aleph_KV_REST_API_URL']) assert(!process.env[key]);
process.env.ALEPH_DIAGNOSTIC_MEMORY='1';
const now=Date.now();
const {privateKey,publicKey}=generateKeyPairSync('ed25519');
const adminToken=mintStudyAdminToken(privateKey,'user-priyanka',now);
const mockOne='gate-da-mock-01', mockTwo='gate-da-mock-02';
const call=(input,session,at=now)=>mockReceiptAction(input,at,publicKey,session);
await assert.rejects(call({action:'browser-link'}),error=>error.status===401);
const {url}=await call({action:'browser-link',adminToken});
const code=url.split('#code=')[1];
const nonce='c'.repeat(64);
const {session}=await call({action:'browser-connect',code,nonce});
assert(browserCookie(session.token,session.maxAge).includes('HttpOnly; Secure; SameSite=Lax'));
assert.equal(readBrowserCookie('another=1; '+browserCookie(session.token,session.maxAge)),session.token);
assert.equal((await call({action:'browser-connect',code,nonce})).session.token,session.token);
await assert.rejects(call({action:'browser-connect',code,nonce:'d'.repeat(64)}),error=>error.status===409);
await assert.rejects(call({action:'browser-connect',code,nonce},null,now+3*86400000),error=>error.status===401);
assert.deepEqual(await call({action:'browser-status'},session.token),{connected:true});

const storageMap=new Map();
const storage={getItem:key=>storageMap.get(key)??null,setItem:(key,value)=>storageMap.set(key,value)};
const attempt={id:randomUUID(),started:now-8000,finished:now-1000,number:2,
  answers:{1:['B'],2:['A'],13:'-'},times:{1:2230,2:1560},flags:{1:true}};
storage.setItem(attemptKey(mockTwo),JSON.stringify(attempt));
let auth=null;
const savedFetch=globalThis.fetch;
globalThis.fetch=async(_url,request)=>{
  try {const body=await call(JSON.parse(request.body),auth);return new Response(JSON.stringify(body));}
  catch(error){return new Response(JSON.stringify({error:error.message}),{status:error.status||500});}
};
try {
  const offline=await syncSavedMocks(storage);
  assert.equal(offline.find(row=>row.paper===mockTwo).status,'needs-connection');
  assert(!JSON.parse(storage.getItem(attemptKey(mockTwo))).answersSynced);
  auth=session.token;
  assert.equal((await syncSavedMocks(storage)).find(row=>row.paper===mockTwo).status,'synced');
  assert(JSON.parse(storage.getItem(attemptKey(mockTwo))).answersSynced);
  assert.equal((await syncSavedMocks(storage)).find(row=>row.paper===mockTwo).status,'nothing-pending');
} finally {globalThis.fetch=savedFetch;}
const {receipts}=await call({action:'list',paperId:mockTwo,adminToken});
assert.equal(receipts.length,1);
assert.equal(receipts[0].answered,2);
assert.equal(receipts[0].scoreThirds,2);
assert(!Object.hasOwn(receipts[0],'submission'));
const restored=await call({action:'restore',paperId:mockTwo},session.token);
assert.deepEqual(restored.attempt.answers,{1:['B'],2:['A']});
assert.deepEqual(restored.attempt.times,attempt.times);
assert.deepEqual(restored.attempt.flags,attempt.flags);
await assert.rejects(call({action:'restore',paperId:mockTwo}),error=>error.status===401);
assert.equal((await call({action:'restore',paperId:mockOne},session.token)).attempt,null);
assert.deepEqual(await mockFeedbackAction({action:'get',paperId:mockTwo,attempt:attempt.id},{browserSession:session.token,now}),{report:null});

// The connection authenticates further papers without a paper-specific link.
await call({action:'submit',paperId:mockOne,attemptId:randomUUID(),started:now-5000,finished:now-1000,
  answers:{1:['B']}},session.token);
assert((await call({action:'restore',paperId:mockOne},session.token)).attempt);
await call({action:'browser-disconnect'},session.token);
assert.deepEqual(await call({action:'browser-status'},session.token),{connected:false});
await assert.rejects(call({action:'restore',paperId:mockTwo},session.token),error=>error.status===401);
await assert.rejects(call({action:'browser-connect',code,nonce}),error=>error.status===401);
console.log('Verified one-time browser pairing, automatic recovery of pending submissions, cross-paper capture, private restoration and disconnect.');
