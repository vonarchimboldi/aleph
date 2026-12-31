export const timedMocks = {
  "gate-da-mock-01": {title:"GATE DA Mock 1",url:"/mock-prep/mock-01/index.html?v=8"},
  "gate-da-mock-02": {title:"GATE DA Mock 2",url:"/mock-prep/mock-02/index.html?v=8"},
  "gate-da-mock-03": {title:"GATE DA Mock 3",url:"/mock-prep/mock-03/index.html?v=8",targetedRepair:true},
  "gate-da-mock-04": {title:"GATE DA Mock 4",url:"/mock-prep/mock-04/index.html",
    questionPdf:"/mock-prep/mock-04/gate-da-mock-04-questions.pdf",targetedRepair:true},
  "gate-da-mock-05": {title:"GATE DA Mock 5",url:"/mock-prep/mock-05/index.html",
    questionPdf:"/mock-prep/mock-05/gate-da-mock-05-questions.pdf",targetedRepair:true},
  "gate-da-mock-06": {title:"GATE DA Mock 6",url:"/mock-prep/mock-06/index.html",
    questionPdf:"/mock-prep/mock-06/gate-da-mock-06-questions.pdf",targetedRepair:true},
  "gate-da-mock-07": {title:"GATE DA Mock 7",url:"/mock-prep/mock-07/index.html",
    questionPdf:"/mock-prep/mock-07/gate-da-mock-07-questions.pdf",targetedRepair:true}
};

export function tutorLink(paper,mock,question) {
  const query=new URLSearchParams({paper,mock});
  if(question) query.set("question",question);
  return "/mock-prep/tutor.html?"+query;
}

export function targetedRepairLink(paper,mock,{mentor=false,set}={}) {
  const query=new URLSearchParams({paper});
  if(mock) query.set("mock",mock);
  if(mentor) query.set("mentor","1");
  if(set) query.set("set",set);
  return "/mock-prep/targeted-repair.html?"+query;
}

export const version = 1;
export const storageKey = "aleph.mock-review.v1";
export const subjects = ["General Aptitude", "Probability and Statistics", "Linear Algebra",
  "Calculus and Optimization", "Programming and DSA", "DBMS", "Machine Learning",
  "AI", "Other", "Unknown"];
export const kinds = {
  knowledge:"Knowledge gap", slip:"Execution slip", decision:"Attempt or timing decision",
  uncertain:"Cause uncertain"
};

const fail = message => { throw new Error(message); };
const text = (value, size) => typeof value === "string" && value.length <= size;
const timestamp = value => typeof value === "string" && Number.isFinite(Date.parse(value));
const validDay = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(+date) && date.toISOString().slice(0,10) === value;
};

export function newMock({title, provider, date, count}, id=crypto.randomUUID()) {
  if (!text(title,100) || !title.trim() || !text(provider,100) || !validDay(date)
      || !Number.isInteger(count) || count<1 || count>150) {
    fail("Enter a mock name, a valid date and 1–150 questions.");
  }
  return {id, title:title.trim(), provider:provider.trim(), date, createdAt:new Date().toISOString(),
    rows:Array.from({length:count},(_,i)=>({
      number:i+1, subject:"", topic:"", action:"", answer:"", timing:"", time:"", confidence:"", note:""
    })), snapshot:null, marked:{}};
}

export function seconds(value) {
  if (typeof value !== "string") return null;
  const trimmed=value.trim();
  if (/^\d{1,4}$/.test(trimmed)) return Number(trimmed);
  const clock=trimmed.match(/^(\d{1,3}):([0-5]\d)$/);
  return clock ? Number(clock[1])*60+Number(clock[2]) : null;
}

export function parseMarks(value) {
  if(typeof value!=="string") return null;
  const clean=value.trim().replace(/^−/,"-");
  if (/^[+-]?(?:\d{1,5}(?:\.\d{1,6})?|\.\d{1,6})$/.test(clean)) return Number(clean);
  const fraction=clean.match(/^([+-]?\d{1,5})\s*\/\s*(\d{1,5})$/);
  return fraction && Number(fraction[2])>0 ? Number(fraction[1])/Number(fraction[2]) : null;
}

function invalidRow(row) {
  if (!subjects.includes(row.subject)) return "choose a subject or Unknown.";
  if (!row.topic.trim()) return "enter a topic or write Unknown.";
  if (!["answered","skipped"].includes(row.action)) return "choose Answered or Skipped.";
  if (!["exact","estimate","recorded-in-aleph","unknown"].includes(row.timing)) return "choose how you know the time.";
  if (row.timing!=="unknown" && seconds(row.time)===null) return "enter seconds or mm:ss.";
  if (row.action==="answered") {
    if (!row.answer.trim()) return "enter your answer.";
    if (!["sure","unsure","guessing","not-recorded"].includes(row.confidence)) return "choose your confidence.";
    if (["unsure","guessing"].includes(row.confidence) && !row.note.trim()) return "describe what you tried before seeing the solution.";
  }
  return "";
}

export function validateSnapshot(rows) {
  return rows.flatMap(row=>{
    const problem=invalidRow(row);
    return problem?[{number:row.number,problem}]:[];
  });
}

export function freeze(mock, now=new Date().toISOString()) {
  if (mock.snapshot) fail("The pre-solution log is already saved.");
  const problems=validateSnapshot(mock.rows);
  if (problems.length) fail("Q"+problems[0].number+": "+problems[0].problem);
  const rows=mock.rows.map(row=>({...row, topic:row.topic.trim(), answer:row.action==="skipped"?"":row.answer.trim(),
    confidence:row.action==="skipped"?"":row.confidence, time:row.timing==="unknown"?"":row.time.trim(), note:row.note.trim()}));
  return {...mock, rows, snapshot:{savedAt:now}, marked:{}};
}

export function validateMark(row, mark) {
  if (mark.status==="void") return {possible:null,earned:null};
  const possible=parseMarks(mark.possible), earned=parseMarks(mark.earned);
  if (possible===null || possible<=0) fail("Enter the maximum marks from the official key or result.");
  if (earned===null || earned>possible || earned< -possible) fail("Enter earned marks between minus the maximum and the maximum.");
  if (row.action==="skipped" && earned!==0) fail("A skipped question must earn zero. Use Void for withdrawn questions.");
  if (!["covered","not-yet-covered","unknown"].includes(mark.coverage)) fail("Choose whether the topic was covered.");
  const lost=possible-earned;
  if (lost>0 && mark.coverage!=="not-yet-covered" && !Object.hasOwn(kinds,mark.kind)) {
    fail("Choose a cause or select Cause uncertain.");
  }
  const automatic = mark.automatic === true && mark.coverage==="unknown" && mark.kind==="uncertain";
  if (earned<=0 && row.action==="answered" && !row.note && !mark.note.trim() && !automatic) {
    fail("Add a short note about what you did, or write that you cannot remember.");
  }
  if (lost>0 && mark.coverage!=="not-yet-covered" && mark.kind!=="uncertain" && !row.note && !mark.note.trim()) {
    fail("Add a line of evidence for the cause you chose.");
  }
  return {possible,earned};
}

export function summary(mock) {
  const result={reviewed:0, voided:0, possible:0, earned:0, lost:0, penalties:0,
    uncovered:0, bySubject:{}, byKind:{}, retest:[]};
  for (const row of mock.rows) {
    const mark=mock.marked[row.number];
    if (!mark) continue;
    result.reviewed++;
    if (mark.status==="void") {result.voided++; continue;}
    const {possible,earned}=validateMark(row,mark);
    const lost=possible-earned;
    result.possible+=possible;
    result.earned+=earned;
    result.lost+=lost;
    result.penalties+=Math.max(0,-earned);
    if (lost>0) {
      result.bySubject[row.subject]=(result.bySubject[row.subject]||0)+lost;
      const kind=mark.coverage==="not-yet-covered"?"Not yet covered":kinds[mark.kind];
      result.byKind[kind]=(result.byKind[kind]||0)+lost;
      if (mark.coverage==="not-yet-covered") result.uncovered+=lost;
    }
    if (row.action==="answered" && earned<possible) result.retest.push(row.number);
  }
  return result;
}

function checkRowShape(row,index) {
  return row && row.number===index+1 && ["subject","topic","action","answer","timing","time","confidence","note"]
    .every(key=>text(row[key],key==="note"?1200:200));
}

export function readBackup(data) {
  if (!data || data.version!==version || !Array.isArray(data.mocks) || data.mocks.length>100) fail("This is not an Aleph mock backup.");
  const ids=new Set();
  for(const mock of data.mocks) {
    if (!mock || !text(mock.id,80) || !/^[a-zA-Z0-9-]+$/.test(mock.id) || ids.has(mock.id) ||
        !text(mock.title,100) || !mock.title.trim() || !text(mock.provider,100) || !validDay(mock.date) || !timestamp(mock.createdAt) ||
        !Array.isArray(mock.rows) || mock.rows.length<1 || mock.rows.length>150 || !mock.rows.every(checkRowShape) ||
        !mock.marked || typeof mock.marked!=="object" || Array.isArray(mock.marked)) fail("The backup contains an invalid mock.");
    ids.add(mock.id);
    if (mock.paper!==undefined && (!Object.hasOwn(timedMocks,mock.paper) || mock.rows.length!==65)) {
      fail("The backup contains an unsupported timed mock.");
    }
    if ([mock.examReflection,mock.followUpReflection].some(note=>note!==undefined&&!text(note,2800))) {
      fail("The overall reflection is invalid.");
    }
    if (mock.sheetChoices!==undefined && (!Array.isArray(mock.sheetChoices) ||
      mock.sheetChoices.some(number=>!Number.isInteger(number)||number<1||number>mock.rows.length))) {
      fail("The answer sheet response formats are invalid.");
    }
    if (mock.snapshot!==null && (!mock.snapshot || !timestamp(mock.snapshot.savedAt) || validateSnapshot(mock.rows).length)) {
      fail("The backup contains an invalid frozen log.");
    }
    for (const [number,mark] of Object.entries(mock.marked)) {
      if (!mock.snapshot || !/^[1-9]\d*$/.test(number) || Number(number)>mock.rows.length || !mark ||
          !["scored","void"].includes(mark.status) || !text(mark.note,1200) ||
          !["possible","earned","coverage","kind"].every(key=>text(mark[key],80)) ||
          (mark.automatic!==undefined && (mark.automatic!==true || !Object.hasOwn(timedMocks,mock.paper)))) {
        fail("The backup contains invalid marking data.");
      }
      validateMark(mock.rows[Number(number)-1],mark);
    }
  }
  return data.mocks;
}
