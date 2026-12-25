import {repairHeadroom} from "./forecast-model.js";
import {practiceFor} from "./remedial.js";

const diagnosedCauses=new Set(["concept","calculation","attempt"]);
export const checkResults={correct:"Correct on my own", retry:"Still need practice"};

export function buildRepairPlan(rows,report,projection=null,preferred=[]) {
  const diagnoses=new Map((report?.rows??[]).map(row=>[row.number,row]));
  const groups=new Map(), retest=[];
  for(const row of rows) {
    if(row.earned>=row.possible) continue;
    const diagnosis=diagnoses.get(row.number);
    if(row.answered) retest.push({id:"retest-"+row.number,number:row.number,subject:row.subject,topic:row.topic});
    if(diagnosis?.cause==="not-yet-covered" || (!row.answered && !diagnosedCauses.has(diagnosis?.cause))) continue;
    const key=JSON.stringify([row.subject,row.topic.trim().toLowerCase()]);
    if(!groups.has(key)) groups.set(key,{subject:row.subject,topic:row.topic,questions:[],lost:0,diagnosis:null});
    const group=groups.get(key);
    group.questions.push(row.number);
    group.lost+=row.possible-row.earned;
    if(!group.diagnosis && diagnosedCauses.has(diagnosis?.cause)) group.diagnosis=diagnosis;
  }
  const order=group=>{
    const index=preferred.findIndex(n=>group.questions.includes(n));
    return index<0?preferred.length:index;
  };
  const priorities=[...groups.values()].map(group=>({...group,
    headroom:projection?repairHeadroom(projection,group.subject,group.topic):null}))
    .sort((a,b)=>order(a)-order(b) || Number(Boolean(b.diagnosis))-Number(Boolean(a.diagnosis)) ||
      (b.headroom?.marks??0)-(a.headroom?.marks??0) || b.lost-a.lost || a.questions[0]-b.questions[0])
    .slice(0,3)
    .map(({diagnosis,...group},index)=>({
      ...group,
      id:"practice-"+group.questions[0],
      day:index<2?2:3,
      cause:diagnosis?.cause??"unclear",
      firstIssue:diagnosis?.firstIssue??"",
      diagnosticQuestion:diagnosis?.completedAt?diagnosis.number:null,
      repair:diagnosis?.repair??"Redo the missed question. Write the rule you used and the first step you would check.",
      successCheck:diagnosis?.successCheck??"Explain why your corrected approach works.",
      practice:practiceFor(group.subject,group.topic)
    }));
  return {priorities,retest,rules:[...new Set((report?.rows??[])
    .filter(row=>row.cause==="attempt"&&row.attemptRule).map(row=>row.attemptRule))].slice(0,2),
    feedbackAt:report?.generatedAt??null,scoreTarget:projection?.target??null};
}
