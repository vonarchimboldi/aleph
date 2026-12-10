import {subjects, validateMark} from "./model.mjs";

export const gateSubjects = subjects.slice(0,8);
const EPSILON=1e-8;

function reviewedMocks(mocks) {
  return mocks.filter(mock => mock.snapshot && mock.rows.every(row => Object.hasOwn(mock.marked,row.number)) &&
      mock.rows.some(row=>mock.marked[row.number].status==="scored"))
    .sort((a,b)=> b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

function scoredQuestions(mock) {
  return mock.rows.flatMap(row=>{
    const mark=mock.marked[row.number];
    if (mark.status==="void") return [];
    const {possible,earned}=validateMark(row,mark);
    return [{
      mockId:mock.id,mockTitle:mock.title,date:mock.date,number:row.number,subject:row.subject,
      topic:row.topic,coverage:mark.coverage,kind:mark.kind,action:row.action,confidence:row.confidence,
      possible,earned,lost:possible-earned
    }];
  });
}

function totals(rows) {
  const result={count:rows.length,askedIn:new Set(rows.map(row=>row.mockId)).size,earned:0,possible:0,lost:0,
    skips:0,fullMarks:0,sureLosses:0,topics:0,rate:null};
  for(const row of rows){
    result.earned+=row.earned;
    result.possible+=row.possible;
    result.lost+=row.lost;
    if(row.action==="skipped") result.skips++;
    if(row.lost<EPSILON) result.fullMarks++;
    if(row.confidence==="sure" && row.lost>=EPSILON) result.sureLosses++;
  }
  result.topics=new Set(rows.map(row=>row.topic.trim().toLowerCase()).filter(topic=>topic && topic!=="unknown")).size;
  if(result.possible) result.rate=result.earned/result.possible;
  return result;
}

function repeatedTopics(rows) {
  const topics=new Map();
  for(const row of rows) {
    if(row.lost<EPSILON) continue;
    const key=row.topic.trim().toLowerCase().replace(/\s+/g," ");
    if(!key||key==="unknown") continue;
    if(!topics.has(key)) topics.set(key,{topic:row.topic,questions:[]});
    topics.get(key).questions.push(row);
  }
  return [...topics.values()].map(group=>({...group,...totals(group.questions)}))
    .filter(group=>group.askedIn>=2)
    .sort((a,b)=>b.askedIn-a.askedIn || b.lost-a.lost || a.topic.localeCompare(b.topic));
}

function rating(covered, uncovered, unknown) {
  if (!covered.count) {
    if(unknown.count) return {label:"Coverage unclear",tone:"neutral"};
    if(uncovered.count) return {label:"Not yet covered",tone:"neutral"};
    return {label:"No marked evidence",tone:"neutral"};
  }
  if (covered.rate+EPSILON>=.8) return {label:"Strong on this sample",tone:"strong"};
  if (covered.rate+EPSILON>=.6) return {label:"Mixed on this sample",tone:"mixed"};
  return {label:"Repair needed",tone:"repair"};
}

export function preparedness(mocks, display="recent") {
  const completed=reviewedMocks(mocks);
  const selected=display==="all"?completed:completed.slice(0,3);
  const rows=selected.flatMap(scoredQuestions);
  const result=gateSubjects.map(subject=>{
    const questions=rows.filter(row=>row.subject===subject);
    const covered=totals(questions.filter(row=>row.coverage==="covered"));
    const uncovered=totals(questions.filter(row=>row.coverage==="not-yet-covered"));
    const unknown=totals(questions.filter(row=>row.coverage==="unknown"));
    const perMock=selected.flatMap(mock=>{
      const paper=questions.filter(row=>row.mockId===mock.id);
      if(!paper.length) return [];
      return [{id:mock.id,title:mock.title,date:mock.date,overall:totals(paper),
        covered:totals(paper.filter(row=>row.coverage==="covered"))}];
    });
    return {subject,overall:totals(questions),covered,uncovered,unknown,perMock,questions,
      level:rating(covered,uncovered,unknown),
      limited:covered.count>0 && (covered.askedIn<2 || covered.count<5 || covered.topics<2),
      repeated:repeatedTopics(questions.filter(row=>row.coverage==="covered"))};
  });
  const offSyllabus=rows.filter(row=>!gateSubjects.includes(row.subject));
  const drafts=mocks.filter(mock=>!mock.snapshot);
  const awaiting=mocks.filter(mock=>mock.snapshot && !mock.rows.every(row=>Object.hasOwn(mock.marked,row.number)));
  return {result,selected,completed,drafts,awaiting,offSyllabus,
    repeated:result.flatMap(subject=>subject.repeated.map(group=>({...group,subject:subject.subject})))
      .sort((a,b)=>b.askedIn-a.askedIn || b.lost-a.lost || a.topic.localeCompare(b.topic))};
}
