import {mockSevenRepairSets} from './_mock07-repair-bank.js';
import {kvCommand} from './_platinum-progress-store.js';
import {gradePracticeResponse,mockSubmittedQuestionRows} from './_mock-receipts.js';
import {repairPaper,repairSets} from '../mock-prep/targeted-repair-bank.js';
import {mockSixRepairSets} from './_mock06-repair-bank.js';
import {mockFiveRepairSets} from './_mock05-repair-bank.js';
import {mockFourRepairSets} from './_mock04-repair-bank.js';

const compareAndSet="local v=redis.call('GET',KEYS[1]); local rev=0; if v then rev=cjson.decode(v).revision end; if rev~=tonumber(ARGV[1]) then return 0 end; redis.call('SET',KEYS[1],ARGV[2]); return 1";
const storeKey=root=>root+':curated-repair';
const fail=(message,status=400)=>Object.assign(new Error(message),{status});
const setsByPaper=new Map([[repairPaper,repairSets],['gate-da-mock-04',mockFourRepairSets],['gate-da-mock-05',mockFiveRepairSets],['gate-da-mock-06',mockSixRepairSets],['gate-da-mock-07',mockSevenRepairSets]]);
export const curatedRepairSetsFor=paperId=>setsByPaper.get(paperId)??[];

export async function readCuratedRepair(root) {
  const raw=await kvCommand(['GET',storeKey(root)]);
  return (typeof raw==='string'?JSON.parse(raw):raw)??{revision:0,sets:{}};
}

export function curatedRepairSummary(state,paperId) {
  return curatedRepairSetsFor(paperId).flatMap(set=>{
    const completed=Object.values(state.sets[set.id]?.answers??{});
    if(!completed.length) return [];
    return [{id:set.id,title:set.title,subject:set.subject,total:set.questions.length,
      attempted:completed.length,correct:completed.filter(item=>item.correct).length,
      independent:completed.filter(item=>item.correct&&!item.assisted).length}];
  });
}

function questionState(question,state) {
  const {answer,hint,why,...visible}=question;
  const submission=state?.answers?.[question.id];
  return {...visible,
    ...(state?.hints?.[question.id]?{hint,usedHint:true}:{}),
    ...(submission?{submission,answer,why}:{})};
}

async function saveQuestion(root,set,question,update) {
  for(let tries=0;tries<6;tries++) {
    const state=await readCuratedRepair(root);
    const before=state.sets[set.id]??{answers:{},hints:{}};
    const after=update(before);
    if(after===before) return questionState(question,before);
    const next={revision:state.revision+1,sets:{...state.sets,[set.id]:after}};
    if(Number(await kvCommand(['EVAL',compareAndSet,1,storeKey(root),String(state.revision),JSON.stringify(next)]))===1) {
      return questionState(question,after);
    }
  }
  throw fail('Your work could not be saved yet. Retry in a moment.',503);
}

export async function curatedRepairAction(input,{root,now,readTutor}) {
  const sets=curatedRepairSetsFor(input.paperId);
  if(!sets.length) throw fail('No targeted practice sets are available for this mock.',404);
  if(input.adminToken&&input.action!=='curated-view') throw fail('Only the learner can record practice work.',403);
  const [receipt,tutor,record]=await Promise.all([
    mockSubmittedQuestionRows(input.paperId,input.attempt),readTutor(root),readCuratedRepair(root)
  ]);
  if(!receipt) throw fail('Open the synced submission for this mock to start the repair.',404);
  const anchors=set=>set.anchors.flatMap(number=>{
    const row=receipt.rows[number-1];
    if(row?.earned>=row?.possible) return [];
    return [{number,done:Boolean(tutor.items[number]?.diagnosis),blank:!row.answer}];
  });
  if(input.action==='curated-view') {
    return {sets:sets.flatMap(set=>{
      const required=anchors(set);
      if(input.paperId!==repairPaper&&!required.length) return [];
      const ready=required.every(row=>row.done);
      const {questions,id,day,subject,title,launch,idea,first,firstAnswer,references}=set;
      return [{id,day,subject,title,launch,anchors:required,ready,count:questions.length,
        ...(ready||input.adminToken?{idea,first,firstAnswer,references,steps:set.steps,reflection:set.reflection,questions:questions.map(q=>({
          ...questionState(q,record.sets[set.id]),
          ...(input.adminToken?{mentorGuide:{answer:q.answer,why:q.why}}:{})
        }))}:{})}];
    })};
  }
  const set=sets.find(set=>set.id===input.set);
  const question=set?.questions.find(q=>q.id===input.question);
  if(!question) throw fail('Choose a question in this repair set.');
  const required=anchors(set);
  if(input.paperId!==repairPaper&&!required.length) throw fail('This practice set was not assigned for this submission.',404);
  if(required.some(row=>!row.done)) throw fail('Review these original questions in the diagnostic tutor before practising their variations.',409);
  if(input.action==='curated-hint') {
    const item=await saveQuestion(root,set,question,before=>before.hints[question.id]||before.answers[question.id]?before:
      {...before,hints:{...before.hints,[question.id]:true}});
    return {item};
  }
  if(input.action==='curated-answer') {
    const work=typeof input.work==='string'?input.work.trim().slice(0,1600):'';
    if(!work||typeof input.withHelp!=='boolean') {
      throw fail('Enter your answer and at least the first step you tried.');
    }
    const response=typeof input.response==='string'?input.response.trim():input.response;
    const graded=gradePracticeResponse(question,response);
    const item=await saveQuestion(root,set,question,before=>{
      if(before.answers[question.id]) return before;
      const submission={response,work,earned:graded.earned,thirds:graded.thirds,correct:graded.correct,
        assisted:input.withHelp||Boolean(before.hints[question.id]),savedAt:new Date(now).toISOString()};
      return {...before,answers:{...before.answers,[question.id]:submission}};
    });
    return {item};
  }
  throw fail('Unknown practice step.');
}
