import {auditForForm,omittedQuestions} from './_mock-review-receipts.js';
import {createHash} from 'node:crypto';
import {kvCommand} from './_platinum-progress-store.js';
import {mockKeyRow,mockPaperIds,mockReceiptLearner,mockStudyReceipts,requireMockLink} from './_mock-receipts.js';
import {requireStudyAdmin} from './_study-admin-auth.js';
import {tags as firstTags} from '../mock-prep/mock-01/tags.js';
import {tags as secondTags} from '../mock-prep/mock-02/tags.js';
import {tags as thirdTags} from '../mock-prep/mock-03/tags.js';
import {evaluateForecast,projectScore} from '../mock-prep/forecast-model.js';
import {requiresForecast,validForecastRevision} from '../mock-prep/forecast-release.js';

const legacy={'gate-da-mock-01':firstTags,'gate-da-mock-02':secondTags,'gate-da-mock-03':thirdTags};
const subjects=new Set(thirdTags.map(tag=>tag.subject));
import {examProjection} from '../mock-prep/exam-projection.js';
const referencePaper='gate-da-mock-03';
const modelVersion='subject-format-v1';
const forecastKey=id=>'aleph:mock-forecast:v1:'+mockReceiptLearner+':'+id;
const compareAndSet="local v=redis.call('GET',KEYS[1]); local rev=0; if v then rev=cjson.decode(v).revision end; if rev~=tonumber(ARGV[1]) then return 0 end; redis.call('SET',KEYS[1],ARGV[2]); return 1";
const fail=(message,status=400)=>Object.assign(new Error(message),{status});

async function readLedger(id) {
  const raw=await kvCommand(['GET',forecastKey(id)]);
  return (typeof raw==='string'?JSON.parse(raw):raw)??{revision:0,forms:[]};
}

function blueprintFor(id,saved) {
  if(saved) return saved.blueprint;
  return legacy[id]?.map((tag,i)=>{
    const [type,marks]=mockKeyRow(id,i+1);
    return {number:i+1,subject:tag.subject,skill:tag.skill,type,marks};
  });
}

function validateBlueprint(blueprint) {
  if(!Array.isArray(blueprint)||blueprint.length!==65) throw fail('A complete 65-question forecast blueprint is required.');
  let total=0,ga=0;
  const clean=blueprint.map((item,i)=>{
    if(!item || item.number!==i+1 || !subjects.has(item.subject) || (i<10)!==(item.subject==='General Aptitude') ||
      !['MCQ','MSQ','NAT'].includes(item.type) || item.marks!==(i<5||(i>=10&&i<35)?1:2) ||
      typeof item.skill!=='string'||!item.skill.trim()||item.skill.length>200) throw fail('Check the forecast blueprint at question '+(i+1)+'.');
    total+=item.marks;
    if(i<10) ga+=item.marks;
    return {number:item.number,subject:item.subject,skill:item.skill.trim(),type:item.type,marks:item.marks};
  });
  if(total!==100||ga!==15) throw fail('The blueprint must carry 100 marks including 15 for General Aptitude.');
  return clean;
}

async function history(before) {
  const papers=await Promise.all(mockPaperIds().map(async id=>{
    const [ledger,receipts]=await Promise.all([requiresForecast(id)?readLedger(id):null,mockStudyReceipts(id)]);
    const eligible=receipts.filter(receipt=>receipt.rows.length===65&&Date.parse(receipt.submittedAt)<before);
    const first=eligible.sort((a,b)=>a.submittedAt.localeCompare(b.submittedAt))[0];
    const matched=ledger?.forms.find(form=>form.revisionId===first?.forecastRevision);
    const saved=matched??ledger?.forms.at(-1);
    const blueprint=blueprintFor(id,saved);
    const outcome=matched&&first?evaluateForecast(matched,first):null;
    return {id,saved,blueprint,first,outcome};
  }));
  const observed=papers.filter(paper=>paper.blueprint&&paper.first)
    .sort((a,b)=>b.first.submittedAt.localeCompare(a.first.submittedAt));
  const observations=observed.flatMap(({id,blueprint,first},age)=>{
    const omit=omittedQuestions(id,first.forecastRevision);
    return first.rows.flatMap((row,i)=>omit.includes(row.number)?[]:[{
      ...row,subject:blueprint[i].subject,skill:blueprint[i].skill,type:blueprint[i].type,
      weight:(first.source==='timed'?1:.65)*.8**age
    }]);
  });
  return {papers,observations};
}

export async function currentRepairProjection(now) {
  const {observations}=await history(now+1);
  return observations.length?projectScore(blueprintFor(referencePaper),observations,{runs:0}):null;
}

export async function diagnosticForecast(paperId,receipt,row) {
  if(!requiresForecast(paperId)||!validForecastRevision(receipt.forecastRevision)||!Number.isFinite(receipt.started)) return null;
  const saved=(await readLedger(paperId)).forms.find(form=>form.revisionId===receipt.forecastRevision);
  if(!saved||receipt.started<saved.frozenAt) return null;
  const predicted=saved.items[row.number-1];
  if(predicted?.marks!==row.possible||predicted.type!==row.type) return null;
  return {predictedOutcomes:predicted.probabilities,expected:predicted.expected,earned:row.earned};
}

function summary(forecast) {
  const {paperId,revisionId,frozenAt,expected,interval,probabilityTarget,target,gap,evidence,subjects,model}=forecast;
  return {examAtFreeze:forecast.examAtFreeze,paperId,revisionId,frozenAt,expected,interval,probabilityTarget,target,gap,evidence,subjects,model};
}
async function freeze(input,now) {
  if(!requiresForecast(input.paperId)||!validForecastRevision(input.revisionId)) {
    throw fail('Freeze a new mock with its paper and answer-key fingerprint. Earlier mocks cannot be backfilled.');
  }
  const blueprint=validateBlueprint(input.blueprint);
  const ledger=await readLedger(input.paperId);
  const existing=ledger.forms.find(form=>form.revisionId===input.revisionId);
  if(existing) {
    if(JSON.stringify(existing.blueprint)!==JSON.stringify(blueprint)) {
      throw fail('The paper fingerprint is already bound to a different blueprint.',409);
    }
    return {forecast:summary(existing)};
  }
  if(mockPaperIds().includes(input.paperId)&&(await mockStudyReceipts(input.paperId)).length) {
    throw fail('A submission already exists for this mock. Its score cannot be forecast retrospectively.',409);
  }
  const {papers,observations}=await history(now);
  const projection=projectScore(blueprint,observations,{seed:Number.parseInt(input.revisionId.slice(0,8),16)});
  const forecast={...projection,examAtFreeze:examProjection(observations),model:modelVersion,paperId:input.paperId,revisionId:input.revisionId,frozenAt:now,blueprint,
    evidence:{papers:papers.filter(p=>p.first&&p.blueprint).map(p=>({paperId:p.id,submittedAt:p.first.submittedAt})),questions:observations.length}};
  const next={revision:ledger.revision+1,forms:[...ledger.forms,forecast]};
  if(Number(await kvCommand(['EVAL',compareAndSet,1,forecastKey(input.paperId),String(ledger.revision),JSON.stringify(next)]))!==1) {
    const saved=(await readLedger(input.paperId)).forms.find(form=>form.revisionId===forecast.revisionId);
    if(saved?.revisionId===forecast.revisionId && JSON.stringify(saved.blueprint)===JSON.stringify(blueprint)) return {forecast:summary(saved)};
    throw fail('A different forecast was frozen at the same time. Reload before proceeding.',409);
  }
  return {forecast:summary(forecast)};
}

export async function mockForecastAction(input,{now,publicKey,browserSession}) {
  if(input.action==='forecast-available') {
    if(!requiresForecast(input.paperId)||!mockPaperIds().includes(input.paperId)||!validForecastRevision(input.revisionId)) return {ready:false};
    const saved=(await readLedger(input.paperId)).forms.find(form=>form.revisionId===input.revisionId);
    const ready=Boolean(saved?.blueprint.every(q=>{
      const key=mockKeyRow(input.paperId,q.number);
      return key?.[0]===q.type&&key[1]===q.marks;
    }));
    if(!ready)return {ready:false};
    // Digest only the active server marking rows. Checking type and marks misses a wrong answer letter.
    const rows=saved.blueprint.map(q=>mockKeyRow(input.paperId,q.number));
    return {ready:true,gradingRevision:createHash('sha256').update(JSON.stringify(rows)).digest('hex')};
  }
  if(input.adminToken) requireStudyAdmin(input,mockReceiptLearner,now,publicKey);
  else if(input.action==='forecast-freeze') throw fail('A mentor access file is required to freeze a forecast.',403);
  else await requireMockLink(input,now,browserSession);
  if(input.action==='forecast-freeze') return freeze(input,now);
  if(input.action!=='forecast-overview') throw fail('Unknown forecast action.');
  const {papers,observations}=await history(now+1);
  // The practice benchmark fixes the subject, item-type and mark mix of an existing paper.
  const current=projectScore(blueprintFor(referencePaper),observations);
  const {items,...projection}=current;
  const audited=papers.filter(row=>row.first&&row.blueprint);
  const forecasts=papers.filter(row=>row.saved).map(({saved,outcome})=>({
    ...summary(saved),
    outcome:outcome?{...outcome,items:outcome.items.sort((a,b)=>a.error-b.error||a.number-b.number)}:null
  }));
  const paired=forecasts.flatMap(row=>row.outcome?[row.outcome]:[]);
  const releaseAudits=Object.fromEntries(papers.flatMap(({id,saved})=>{
    const receipt=auditForForm(id,saved?.revisionId);
    return receipt?[[id,receipt]]:[];
  }));
  return {referencePaper,releaseAudits,examProjection:examProjection(observations),projection,evidence:{mocks:audited.length,questions:observations.length},
    forecasts,unpaired:audited.filter(row=>!row.outcome).map(row=>row.id),
    calibration:{count:paired.length,withinBand:paired.filter(row=>row.inInterval).length,
      meanError:paired.length?paired.reduce((sum,row)=>sum+row.error,0)/paired.length:null,
      meanAbsoluteError:paired.length?paired.reduce((sum,row)=>sum+Math.abs(row.error),0)/paired.length:null}};
}
