import {createHash, randomBytes} from 'node:crypto';
import {kvCommand} from './_platinum-progress-store.js';
import {assertStore} from './_math-diagnostic-store.js';
import {requireStudyAdmin} from './_study-admin-auth.js';
import {REVIEW_PUBLIC_KEY} from './_feedback-review-key.js';
import {mockOneKey} from './_mock-one-key.js';
import {mockTwoKey} from './_mock-two-key.js';
import {mockThreeKey} from './_mock-three-key.js';
import {mockFourKey} from './_mock-four-key.js';
import {mockFiveKey} from './_mock-five-key.js';
import {mockSixKey} from './_mock-six-key.js';
import {mockSevenKey} from './_mock-seven-key.js';
import {validForecastRevision} from '../mock-prep/forecast-release.js';
import {browserConnected,connectBrowser,createBrowserInvite,disconnectBrowser} from './_mock-browser.js';

export const mockReceiptLearner = 'user-priyanka';
const mockOne = 'gate-da-mock-01';
const papers = {
  [mockOne]:{url:'/mock-prep/mock-01/index.html', key:mockOneKey},
  'gate-da-mock-02':{url:'/mock-prep/mock-02/index.html',
    key:mockTwoKey},
  'gate-da-mock-03':{url:'/mock-prep/mock-03/index.html',
    key:mockThreeKey},
  'gate-da-mock-04':{url:'/mock-prep/mock-04/index.html',
    key:mockFourKey},
  'gate-da-mock-05':{url:'/mock-prep/mock-05/index.html',
    key:mockFiveKey},
  'gate-da-mock-06':{url:'/mock-prep/mock-06/index.html',
    key:mockSixKey},
  'gate-da-mock-07':{url:'/mock-prep/mock-07/index.html',
    key:mockSevenKey}
};
const duration = 180 * 60 * 1000;
const syncLifetime = 30 * 86400000;
const prefix = paperId => 'aleph:mock-receipts:v1:' + mockReceiptLearner + ':' + paperId;
const receiptKey = paperId => prefix(paperId) + ':receipts';
const cas = "local v=redis.call('GET',KEYS[1]); local rev=0; if v then rev=cjson.decode(v).revision end; if rev~=tonumber(ARGV[1]) then return 0 end; redis.call('SET',KEYS[1],ARGV[2]); return 1";
const fail = (message, status = 400) => Object.assign(new Error(message), {status});
const tokenKey = (paperId,token) => prefix(paperId) + ':sync:' + createHash('sha256').update(token).digest('hex');

async function read(key) {
  const raw = await kvCommand(['GET',key]);
  return typeof raw === 'string' ? JSON.parse(raw) : raw;
}

export const mockPaperIds=()=>Object.keys(papers);

export const scoreMockOne = answers => scoreMock(papers[mockOne].key,answers);

export function correctMockResponse(paperId,number,response) {
  return scoreMock(papers[paperId].key,{[number]:response}).correct===1;
}

export function gradePracticeResponse({type,marks,answer},response) {
  const totals=scoreMock([[type,marks,answer]],{1:response});
  const thirds=totals.scoreThirds;
  return {thirds,correct:totals.correct===1,earned:thirds<0?'-'+marks+'/3':String(thirds/3)};
}

function scoreMock(paperKey,answers) {
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) throw fail('An answer record is required.');
  const totals = {answered:0, correct:0, incorrect:0, blank:paperKey.length, scoreThirds:0,
    maxMarks:paperKey.reduce((sum, [, marks])=>sum+marks,0)};
  for (const [question, response] of Object.entries(answers)) {
    const number = Number(question);
    const row = paperKey[number - 1];
    if (String(number) !== question || !Number.isInteger(number) || !row) throw fail('Unknown question in submission.');
    const [type, marks] = row;
    if (type === 'NAT') {
      if (typeof response !== 'string' || response.length > 34 ||
          !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(response) || !Number.isFinite(Number(response))) {
        throw fail('Invalid numerical answer.');
      }
    } else {
      if (!Array.isArray(response) || !response.length || response.length > (type === 'MCQ' ? 1 : 4) ||
          new Set(response).size !== response.length || response.some(x=>!['A','B','C','D'].includes(x))) {
        throw fail('Invalid choice answer.');
      }
    }
    const correct = earnedThirds(row,response) === marks*3;
    totals.answered++;
    totals.blank--;
    if (correct) {
      totals.correct++;
      totals.scoreThirds += marks * 3;
    } else {
      totals.incorrect++;
      if (type === 'MCQ') totals.scoreThirds -= marks;
    }
  }
  return totals;
}

function earnedThirds([type, marks, key], response) {
  if (response===undefined) return 0;
  const correct=type==='NAT' ? Number(response)>=key[0] && Number(response)<=key[1] :
    response.length===key.length && response.every(value=>key.includes(value));
  return correct?marks*3:type==='MCQ'?-marks:0;
}

export async function mockSubmittedQuestionRows(paperId, attemptId) {
  const stored=await read(receiptKey(paperId));
  const receipt=stored?.receipts?.find(row=>row.attemptId===attemptId && row.answered && row.submission);
  if(!receipt) return null;
  const {answers,times}=receipt.submission;
  const rows=papers[paperId].key.map((key,i)=>{
    const number=i+1,response=answers[number];
    return {number,type:key[0],possible:key[1],earned:earnedThirds(key,response)/3,
      answer:Array.isArray(response)?response.join(''):response??'',time:times?.[number]??null};
  });
  return {rows,submittedAt:receipt.submittedAt,started:receipt.submission.started??null,
    forecastRevision:receipt.submission.forecastRevision??null};
}

export async function mockStudyReceipts(paperId, {describeAnswer}={}) {
  const record=await read(receiptKey(paperId));
  return (record?.receipts??[]).filter(receipt=>receipt.answered>0).map(receipt=>{
    const {attemptId,submittedAt,scoreThirds,maxMarks,submission,source}=receipt;
    const rows=submission?papers[paperId].key.map((key,index)=>{
      const response=submission.answers[index+1];
      const row={number:index+1,possible:key[1],earned:earnedThirds(key,response)/3,answered:response!==undefined};
      return describeAnswer ? {...row,...describeAnswer(key,response,row)} : row;
    }):[];
    return {attemptId,paperId,submittedAt,started:submission?.started??null,forecastRevision:submission?.forecastRevision??null,scoreThirds,maxMarks,source:source??'timed',rows};
  }).sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt));
}

export async function requireMockLink(input, now=Date.now(), browserSession=null) {
  assertStore();
  if (!Object.hasOwn(papers,input.paperId)) throw fail('Unknown mock paper.',404);
  if (await browserConnected(browserSession,now)) return;
  if (typeof input.token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(input.token)) throw fail('Connect this browser to Aleph to sync mock results.',401);
  const link = await read(tokenKey(input.paperId,input.token));
  if (!link || link.expiresAt <= now) throw fail('The private mock link expired. Ask your mentor for a new link.',401);
}
export function mockKeyRow(paperId, number) {
  return Object.hasOwn(papers,paperId)?papers[paperId].key[number-1]:undefined;
}

export async function mockReceiptAction(input, now=Date.now(), publicKey=REVIEW_PUBLIC_KEY, browserSession=null) {
  assertStore();
  if (input.action==='browser-link') {
    requireStudyAdmin(input,mockReceiptLearner,now,publicKey);
    return createBrowserInvite(now);
  }
  if (input.action==='browser-connect') {
    return {connected:true,session:await connectBrowser(input.code,input.nonce,now)};
  }
  if (input.action==='browser-status') return {connected:await browserConnected(browserSession,now)};
  if (input.action==='browser-disconnect') {
    await disconnectBrowser(browserSession,now);
    return {connected:false,session:{token:'',maxAge:0}};
  }
  const {paperId} = input;
  if (!Object.hasOwn(papers,paperId)) throw fail('This mock paper is not available for shared receipts.',404);
  const recordsKey = receiptKey(paperId);
  if (input.action === 'link' || input.action === 'list') {
    requireStudyAdmin(input,mockReceiptLearner,now,publicKey);
    if (input.action === 'list') {
      const stored = await read(recordsKey);
      return {receipts:[...(stored?.receipts ?? [])].sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt)).map(({submission,...summary})=>summary)};
    }
    const token = randomBytes(32).toString('base64url');
    const expiresAt = now + syncLifetime;
    await kvCommand(['SET',tokenKey(paperId,token),JSON.stringify({expiresAt}),'EX',String(syncLifetime / 1000)]);
    return {url:papers[paperId].url+'#sync='+token,expiresAt:new Date(expiresAt).toISOString()};
  }
  if (input.action==='restore') {
    await requireMockLink(input,now,browserSession);
    const stored=await read(recordsKey);
    const available=(stored?.receipts??[]).filter(item=>item.answered&&item.submission);
    const latest=input.attemptId===undefined
      ? available.filter(item=>item.source!=="answer-sheet").sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt))[0]
      : available.find(item=>item.attemptId===input.attemptId);
    return {attempt:latest?{...latest.submission,id:latest.attemptId,number:1,source:latest.source,
      sharedReceipt:latest.receivedAt,answersSynced:true}:null};
  }
  const sheet=input.action==='sheet-submit';
  if (input.action!=='submit' && !sheet) throw fail('Unknown mock receipt action.');
  await requireMockLink(input,now,browserSession);
  const {attemptId, started, finished} = input;
  if (typeof attemptId !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(attemptId) ||
      !Number.isSafeInteger(finished) || finished<=0 || finished>now+5*60000 ||
      (!sheet&&(!Number.isSafeInteger(started)||started<=0||finished<started||finished-started>duration))) {
    throw fail('A completed timed sitting is required.');
  }
  if(input.forecastRevision!==undefined&&!validForecastRevision(input.forecastRevision)) throw fail('Invalid pre-sitting forecast reference.');
  const totals=scoreMock(papers[paperId].key,input.answers);
  if(sheet&&!totals.answered) throw fail('Confirm original answers before saving this sheet.');
  const questionMap=(value,valid)=>{
    if(value===undefined) return {};
    if(!value || typeof value!=='object' || Array.isArray(value)) throw fail('Invalid question details.');
    for(const [number,detail] of Object.entries(value)) {
      if(!/^(?:[1-9]|[1-5][0-9]|6[0-5])$/.test(number) || !valid(detail)) throw fail('Invalid question details.');
    }
    return value;
  };
  const times=questionMap(input.times,ms=>Number.isSafeInteger(ms)&&ms>=0&&ms<=duration);
  const flags=questionMap(input.flags,value=>typeof value==='boolean');
  const receipt={attemptId,submittedAt:new Date(finished).toISOString(),receivedAt:new Date(now).toISOString(),
    ...totals, ...(sheet?{source:'answer-sheet'}:{}),
    submission:{...(sheet?{}:{started,...(input.forecastRevision?{forecastRevision:input.forecastRevision}:{})}),finished,answers:input.answers,times,flags}};
  // The learner response deliberately omits the score and the key.
  const acknowledge = ({attemptId,receivedAt}) => ({attemptId,receivedAt});
  for (let tries = 0; tries < 8; tries++) {
    const record = await read(recordsKey) ?? {revision:0,receipts:[]};
    const existing = record.receipts.find(item=>item.attemptId === attemptId);
    if(existing?.submission) return acknowledge(existing);
    if(existing && (existing.submittedAt!==receipt.submittedAt ||
        Object.keys(totals).some(key=>existing[key]!==totals[key]))) throw fail('This attempt differs from its saved receipt.',409);
    if(!existing && record.receipts.length>=25) throw fail('This mock’s shared receipt history is full.',409);
    const saved=existing?{...existing,submission:receipt.submission}:receipt;
    const receipts=existing?record.receipts.map(item=>item.attemptId===attemptId?saved:item):[...record.receipts,saved];
    const next={revision:record.revision+1,receipts};
    if (Number(await kvCommand(['EVAL',cas,1,recordsKey,String(record.revision),JSON.stringify(next)]))===1) return acknowledge(saved);
  }
  throw fail('The mock could not sync yet. Retry from the saved sitting.',503);
}

export async function timedMockCompletions(learner) {
  if (learner !== mockReceiptLearner) return [];
  const completions = await Promise.all(Object.keys(papers).map(async paperId => {
    const record = await read(receiptKey(paperId));
    const submission = (record?.receipts ?? []).filter(receipt=>receipt.answered)
      .sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt))[0];
    return submission ? {userId:learner,materialId:paperId+'-timed-sitting',submittedAt:submission.submittedAt} : null;
  }));
  return completions.filter(Boolean);
}
