import {omittedQuestions} from './_mock-review-receipts.js';
import {kvCommand} from './_platinum-progress-store.js';
import {currentRepairProjection} from './_mock-forecast.js';
import {mockStudyReceipts} from './_mock-receipts.js';
import {tags as firstTags} from '../mock-prep/mock-01/tags.js';
import {tags as secondTags} from '../mock-prep/mock-02/tags.js';
import {tags as thirdTags} from '../mock-prep/mock-03/tags.js';
import {tags as fourthTags} from '../mock-prep/mock-04/tags.js';
import {tags as fifthTags} from '../mock-prep/mock-05/tags.js';
import {tags as sixthTags} from '../mock-prep/mock-06/tags.js';
import {tags as seventhTags} from '../mock-prep/mock-07/tags.js';
import {curatedRepairSetsFor,curatedRepairSummary,readCuratedRepair} from './_mock-curated-repair.js';
import {learningSummary} from './_mock-tutor-learning.js';
import {readTutor,tutorReport,readMockPaper} from './_mock-tutor.js';
import {questionPattern,describeMiss} from './_mock-errors.js';
import {buildRepairPlan,checkResults} from '../mock-prep/repair-plan.js';

const tags={'gate-da-mock-01':firstTags,'gate-da-mock-02':secondTags,'gate-da-mock-03':thirdTags,'gate-da-mock-04':fourthTags,'gate-da-mock-05':fifthTags,'gate-da-mock-06':sixthTags,'gate-da-mock-07':seventhTags};
const cas="local v=redis.call('GET',KEYS[1]); local rev=0; if v then rev=cjson.decode(v).revision end; if rev~=tonumber(ARGV[1]) then return 0 end; redis.call('SET',KEYS[1],ARGV[2]); return 1";
const fail=(message,status=400)=>Object.assign(new Error(message),{status});

async function read(key) {
  const value=await kvCommand(['GET',key]);
  return typeof value==='string'?JSON.parse(value):value;
}

async function studyAttempt(receipt,keyFor,projection) {
  const root=keyFor(receipt.paperId,receipt.attemptId);
  const [prior,progress,tutor,curated]=await Promise.all([
    read(root),read(root+':study-checks'),readTutor(root),curatedRepairSetsFor(receipt.paperId).length?readCuratedRepair(root):null
  ]);
  const report=tutorReport(prior,tutor);
  const uncovered=new Set((report?.rows??[]).filter(row=>row.cause==='not-yet-covered').map(row=>row.number));
  const rows=receipt.rows.map(row=>{
    const tag=tags[receipt.paperId][row.number-1];
    return {...row,subject:tag.subject,topic:tag.skill,
      coverage:uncovered.has(row.number)?'not-yet-covered':tutor.items[row.number]?.coverage==='covered'?'covered':'unknown'};
  });
  const omitted=omittedQuestions(receipt.paperId,receipt.forecastRevision);
  const eligible=rows.filter(row=>!omitted.includes(row.number));
  const priorities=['gate-da-mock-05','gate-da-mock-06','gate-da-mock-07'].includes(receipt.paperId)
    ?curatedRepairSetsFor(receipt.paperId).filter(set=>set.day<4).flatMap(set=>set.anchors)
    :[];
  const plan=buildRepairPlan(eligible,report,projection,priorities);
  const checks={...(progress?.checks??{})};
  for(const row of rows) {
    const retest=tutor.items[row.number]?.retest;
    if(!retest) continue;
    const correct=retest.correct&&retest.independent;
    const note=retest.correct?'Full marks on the original retest.':'The original retest still lost marks.';
    checks['retest-'+row.number]={source:'tutor',result:correct?'correct':'retry',subject:row.subject,topic:row.topic,
      note:note+(retest.independent?' Without notes.':' With help.'),updatedAt:retest.at};
  }
  for(const task of plan.priorities) {
    const practice=Object.values(tutor.items[task.diagnosticQuestion]?.practiceChecks??{});
    if(practice.length!==5) continue;
    const independent=practice.filter(check=>check.result==='independent').length;
    checks[task.id]={source:'tutor',result:independent===5?'correct':'retry',subject:task.subject,topic:task.topic,
      note:independent+' of 5 variations solved independently.',updatedAt:practice.map(check=>check.at).sort().at(-1)};
  }
  const diagnosed=Object.values(tutor.items).filter(item=>item.diagnosis).length;
  return {...receipt,rows,plan,checks,curatedPractice:curated?curatedRepairSummary(curated,receipt.paperId):[],tutorLearning:learningSummary(tutor.items),
    tutorProgress:{diagnosed,total:eligible.filter(row=>row.earned<row.possible).length}};
}

export async function mockStudyAction(input,{keyFor,now}) {
  if(input.action==='error-analysis') {
    const receipts=await mockStudyReceipts(input.paperId,{describeAnswer:questionPattern});
    // Same baseline as the forecast. A later redo must never replace a first sitting.
    const receipt=receipts.filter(r=>r.rows.length===65&&Date.parse(r.submittedAt)<=now)
      .sort((a,b)=>a.submittedAt.localeCompare(b.submittedAt))[0];
    if(!receipt) return {paper:null};
    const {paperId,attemptId,forecastRevision}=receipt;
    const root=keyFor(paperId,attemptId);
    const [prior,tutor,{paper}]=await Promise.all([read(root),readTutor(root),readMockPaper(paperId)]);
    const report=tutorReport(prior,tutor);
    const diagnoses=new Map(report?.rows?.map(d=>[d.number,d])??[]);
    const omitted=omittedQuestions(paperId,forecastRevision);
    const rows=receipt.rows.filter(row=>!omitted.includes(row.number)).map(row=>{
      const entry={...row,subject:tags[paperId][row.number-1].subject};
      if(row.earned===row.possible) return entry;
      const {prompt,options}=paper[row.number-1];
      return {...entry,topic:tags[paperId][row.number-1].skill,prompt,options,
        ...describeMiss(diagnoses.get(row.number),tutor.items[row.number])};
    });
    return {paper:{paperId,attemptId,omitted,rows}};
  }
  const [receipts,projection]=await Promise.all([mockStudyReceipts(input.paperId),
    currentRepairProjection(now).catch(()=>null)]);
  if(input.action==='study') {
    return {attempts:await Promise.all(receipts.map(receipt=>studyAttempt(receipt,keyFor,projection)))};
  }
  if(input.adminToken) throw fail('Practice checks must be recorded in the learner’s connected browser.',403);
  const receipt=receipts.find(receipt=>receipt.attemptId===input.attempt);
  if(!receipt) throw fail('This mock submission has not synced to Aleph.',404);
  const {plan}=await studyAttempt(receipt,keyFor,projection);
  const task=[...plan.priorities,...plan.retest].find(task=>task.id===input.task);
  if(!task ||
    !Object.hasOwn(checkResults,input.result) || typeof input.note!=='string' || input.note.length>600) {
    throw fail('Choose a result for a task in this mock’s plan.');
  }
  const root=keyFor(input.paperId,input.attempt)+':study-checks';
  const check={result:input.result,note:input.note.trim(),updatedAt:new Date(now).toISOString(),
    subject:task.subject,topic:task.topic};
  for(let tries=0;tries<8;tries++) {
    const {revision,checks}=await read(root)??{revision:0,checks:{}};
    if(checks[input.task]?.result===check.result && checks[input.task].note===check.note) {
      return {check:checks[input.task]};
    }
    const next={revision:revision+1,checks:{...checks,[input.task]:check}};
    if(Number(await kvCommand(['EVAL',cas,1,root,String(revision),JSON.stringify(next)]))===1) return {check};
  }
  throw fail('This check could not be saved yet. Try again.',503);
}
