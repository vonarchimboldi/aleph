import {feedbackCache,workingForMock,attachedBeforeLock} from "./working.mjs";
import {screenshotTiles} from "./feedback-images.mjs";
import {validateMark} from "./model.mjs";
import {sheetAnswers} from "./answer-sheet.mjs";
import {officialPractice} from "./remedial.mjs";

export const feedbackNoticeKey="aleph.mock-feedback-ready.v1";
const accessKey="aleph-study-admin:user-priyanka";
const reviewVersion="v2";
const screenshotVersion="v2";
const labels={
  concept:"Conceptual mistake",calculation:"Calculation or transcription slip",attempt:"Attempt or timing decision",
  unclear:"Cause unclear","not-yet-covered":"Not yet covered",sound:"Sound approach"
};
const questioned=new Set();

export function mockFeedbackRequest(paper,attempt,preferAdmin=false) {
  let token,adminToken,reviewer=false;
  try {
    token=localStorage.getItem("aleph.mock-sitting."+paper+".mentor-link");
    adminToken=sessionStorage.getItem(accessKey);
    reviewer=sessionStorage.getItem("aleph-session")==="reviewer";
  } catch {}
  return async(action,payload={})=>{
    const response=await fetch("/api/mock-feedback",{
      method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(100000),
      body:JSON.stringify({action,paperId:paper,attempt,...(adminToken&&(preferAdmin||reviewer)?{adminToken}:{token}),...payload})
    });
    const result=await response.json().catch(()=>null);
    if(!response.ok) throw Object.assign(Error(result?.error??"Aleph could not finish this step. Retry to continue."),
      {status:response.status});
    return result;
  };
}

async function hash(value) {
  const bytes=new TextEncoder().encode(JSON.stringify(value));
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(b=>b.toString(16).padStart(2,"0")).join("");
}

export function feedbackReady(storage,attempt) {
  try {return JSON.parse(storage.getItem(feedbackNoticeKey)||"{}")[attempt]??null;}
  catch {return null;}
}

async function saveLocal(attempt,report) {
  await feedbackCache("report:"+attempt,report);
  try {
    const values=JSON.parse(localStorage.getItem(feedbackNoticeKey)||"{}");
    localStorage.setItem(feedbackNoticeKey,JSON.stringify({...values,[attempt]:report.generatedAt}));
  } catch {}
}

async function* readExamFiles(mock,files,request,onProgress) {
  for(const [i,file] of files.entries()) {
    const numbered=file.questions;
    if(!numbered.length) continue;
    const sourceKind=attachedBeforeLock(mock,file)?"before reflection lock":"after reflection lock";
    for await(const tile of screenshotTiles(file.blob)) {
      onProgress(`Reading file ${i+1} of ${files.length} · page ${tile.page}, piece ${tile.index}`);
      const source=`File ${i+1}, page ${tile.page}, piece ${tile.index} (${sourceKind})`;
      const cacheKey=`tile:${screenshotVersion}:${mock.id}:${file.id}:${tile.page}:${tile.index}:${numbered.join("-")}`;
      let observations=await feedbackCache(cacheKey);
      if(!observations) {
        ({observations}=await request("tile",{questions:numbered,source,sheet:file.wholeSheet===true,image:tile.image()}));
        await feedbackCache(cacheKey,observations);
      }
      for(const observation of observations) yield {observation,source,numbered};
    }
  }
}

export async function readTutorWorking(mock,onProgress) {
  const files=await workingForMock(mock.id);
  if(!files.length) return null;
  const request=mockFeedbackRequest(mock.paper,mock.id);
  const notes={};
  for await (const {observation,source} of readExamFiles(mock,files,request,onProgress)) {
    if(!observation.question||!observation.working) continue;
    const number=observation.question;
    notes[number]=[notes[number],source+" · "+observation.working].filter(Boolean).join("\n").slice(0,3900);
  }
  return notes;
}

export async function readWholeSheet(mock,questions,onProgress) {
  const request=mockFeedbackRequest(mock.paper,mock.id);
  const {ready}=await request("check");
  if(!ready) throw Error("The AI reader is unavailable. Your file remains attached.");
  const files=(await workingForMock(mock.id)).filter(file=>file.wholeSheet);
  if(!files.length) throw Error("Attach the answer sheet first.");
  const observations=[];
  for await(const {observation} of readExamFiles(mock,files,request,onProgress)) {
    if(observation.finalAnswer) observations.push({number:observation.question,readability:observation.readability,answer:observation.finalAnswer});
  }
  return sheetAnswers(observations,questions);
}

function rowsToReview(mock,files,observed) {
  const tagged=new Set(files.filter(file=>!file.wholeSheet).flatMap(file=>file.questions));
  return mock.rows.filter(row=>{
    const mark=mock.marked[row.number];
    if(!mark||mark.status==="void") return false;
    const {possible,earned}=validateMark(row,mark);
    return (row.action==="answered"&&(earned<possible||["unsure","guessing"].includes(row.confidence))) ||
      tagged.has(row.number) || observed.has(row.number) || (row.action==="skipped" && Boolean(row.note.trim()));
  });
}

async function generateFeedback(mock,questions,key,onProgress) {
  const request=mockFeedbackRequest(mock.paper,mock.id);
  const {ready}=await request("check");
  if(!ready) throw Error("The AI tutor is unavailable. Your answer sheets and reflection are saved.");
  const files=await workingForMock(mock.id);
  const observed=new Set();
  const collected=new Map(mock.rows.map(({number})=>[number,{summary:"",extra:"",unreadable:false}]));
  for await(const {observation,source,numbered} of readExamFiles(mock,files,request,onProgress)) {
    const targets=observation.question===0?numbered:[observation.question];
    for(const number of targets) {
      const evidence=collected.get(number);
      if(!evidence) continue;
      if(observation.question===0||observation.readability!=="clear") evidence.unreadable=true;
      if(observation.question===0||!observation.working) continue;
      observed.add(number);
      const line=source+" · "+observation.readability+": "+observation.working;
      if(evidence.extra.length+line.length>3100) {
        const input={number,summary:evidence.summary,extra:evidence.extra};
        const combineKey="combine:"+mock.id+":"+await hash(input);
        let summary=await feedbackCache(combineKey);
        if(!summary) {
          ({summary}=await request("combine",input));
          await feedbackCache(combineKey,summary);
        }
        evidence.summary=summary;
        evidence.extra="";
      }
      evidence.extra+=(evidence.extra?"\n":"")+line;
    }
  }
  const rows=rowsToReview(mock,files,observed);
  if(!rows.length) throw Error("No question had a missed answer, uncertainty or working to review.");
  const diagnosed=[];
  for(const [i,row] of rows.entries()) {
    onProgress(`Reviewing Q${row.number} · ${i+1} of ${rows.length}`);
    const {number,action,answer,note,confidence,timing,time,subject,topic}=row;
    const question=questions[number-1], modelEvidence=collected.get(number);
    const payload={number,prompt:question.prompt,options:question.options??[],why:key[number-1].why,
      reflection:{action,answer,note,confidence,timing,time,coverage:mock.marked[number].coverage},
      examReflection:[mock.examReflection,mock.followUpReflection?"Follow-up note recorded after lock: "+mock.followUpReflection:""].filter(Boolean).join("\n"),
      evidence:[modelEvidence.summary,modelEvidence.extra].filter(Boolean).join("\n"),unreadable:modelEvidence.unreadable};
    const diagnosisKey=`diag:${reviewVersion}:${mock.id}:${await hash(payload)}`;
    let diagnosis=await feedbackCache(diagnosisKey);
    if(!diagnosis) {
      ({diagnosis}=await request("diagnose",payload));
      await feedbackCache(diagnosisKey,diagnosis);
    }
    diagnosed.push({...diagnosis,topic,subject});
  }
  const {report}=await request("save",{rows:diagnosed});
  await saveLocal(mock.id,report);
  return report;
}

function node(tag,text,attributes={}) {
  const element=document.createElement(tag);
  if(text) element.textContent=text;
  for(const [name,value] of Object.entries(attributes)) element.setAttribute(name,value);
  return element;
}

const keysBySkill=[
  [/conditional|covariance|variance|probability|geometric/i,2026,[44,63]],
  [/eigen|projection|rank|principal component/i,2025,[28,50]],
  [/hash|probing/i,2025,[18]],
  [/graph|travers|search frontier/i,2024,[14,44]],
  [/dependencies|decomposition/i,2024,[46]],
  [/warehouse|cube|rollup/i,2025,[46]],
  [/sql|aggregation|join|NULL/i,2026,[51,60]],
  [/perceptron/i,2025,[22]],
  [/cross.validation|validation/i,2026,[12]],
  [/classifier|boundary|regression/i,2025,[55]],
  [/Bayesian|Bayes/i,2024,[24,64]]
];

function practiceLink(item) {
  const match=keysBySkill.find(([pattern])=>pattern.test(item.topic));
  const fallback=officialPractice.find(pack=>pack.subject===item.subject);
  const year=match?.[1]??fallback?.year, numbers=match?.[2]??fallback?.questions;
  if(!year) return null;
  return node("a",`GATE DA ${year} · ${numbers.map(n=>"Q"+n).join(", ")}`,
    {class:"quiet",href:`/gate-da-papers/gate-da-${year}-question-paper.pdf`,target:"_blank",rel:"noopener"});
}

export function repairPriorities(rows) {
  const groups=new Map();
  for(const row of rows) {
    if(!["concept","calculation","attempt"].includes(row.cause)||row.earned>=row.possible) continue;
    const id=JSON.stringify([row.subject,row.topic,row.cause]);
    const group=groups.get(id)??{...row,lost:0,questions:[]};
    group.lost+=row.possible-row.earned;
    group.questions.push(row.number);
    groups.set(id,group);
  }
  return [...groups.values()].sort((a,b)=>b.lost-a.lost||a.number-b.number).slice(0,3);
}

export function renderFeedback(report) {
  const section=node("section","",{class:"working-panel"});
  section.append(node("h3","Answer sheet feedback"));
  const priorities=repairPriorities(report.rows);
  if(priorities.length) {
    const list=node("ol");
    priorities.forEach((item,i)=>{
      const li=node("li");
      li.append(node("strong",`Repair Day ${i<2?2:3} · ${item.topic}`),
        node("p",`${labels[item.cause]} · ${item.questions.map(n=>"Q"+n).join(", ")} · ${Number(item.lost.toFixed(2))} marks lost`),
        node("p",item.repair),node("p","Check your repair by trying this. "+item.successCheck));
      const practice=practiceLink(item);
      if(practice) li.append(practice);
      list.append(li);
    });
    section.append(list);
  } else section.append(node("p","Review the evidence below before choosing a repair. No targeted loss is established yet."));
  const wrong=report.rows.filter(row=>row.earned<row.possible && row.cause!=="not-yet-covered");
  if(wrong.length) section.append(node("p","Day 3 retest without notes · "+wrong.map(row=>"Q"+row.number).join(", ")));
  const rules=[...new Set(report.rows.map(row=>row.attemptRule).filter(Boolean))].slice(0,2);
  if(rules.length) {
    const list=node("ul");
    rules.forEach(rule=>list.append(node("li",rule)));
    section.append(node("h4","Attempt rules for the next mock"),list);
  }
  for(const row of report.rows) {
    const details=node("details");
    details.append(node("summary",`Q${row.number} · ${labels[row.cause]??"Cause unclear"}`),
      node("p",row.evidence),node("p",row.firstIssue),node("p",row.explanation),node("p",row.repair));
    section.append(details);
  }
  return section;
}

export async function sharedFeedback(paper,attempt,preferAdmin=false) {
  const {report}=await mockFeedbackRequest(paper,attempt,preferAdmin)("get");
  return report;
}

export function mockFeedbackPanel(mock,questions,key) {
  const section=node("section","",{class:"working-panel"});
  const status=node("p","",{role:"status"});
  const output=node("div");
  const generate=node("button","Generate remedial feedback",{type:"button", "data-generate-feedback":""});
  const load=node("button","Load saved AI feedback",{type:"button",class:"quiet"});
  section.append(node("h3","Generate feedback from the answer sheet"),
    node("p","Use the attached pages and your reflection to get a repair plan. Aleph reads the whole sheet and matches numbered working to questions."),
    generate,load,status,output);
  const show=report=>{
    if(report) {
      const practice=node("a","Open your Day 2 and Day 3 practice",
        {class:"button",href:"/mock-prep/remedial.html?mock="+encodeURIComponent(mock.id)});
      output.replaceChildren(practice,renderFeedback(report));
      generate.textContent="Update remedial feedback";
    }
  };
  feedbackCache("report:"+mock.id).then(show).catch(()=>{});
  load.onclick=async()=>{
    load.disabled=true;
    try {
      const report=await sharedFeedback(mock.paper,mock.id);
      if(report) {await saveLocal(mock.id,report);show(report);status.textContent="Saved feedback loaded.";}
      else status.textContent="No saved feedback for this attempt yet.";
    } catch(error) {status.textContent=error.message;}
    finally {load.disabled=false;}
  };
  generate.onclick=async()=>{
    if(questioned.has(mock.id)) {status.textContent="Feedback generation is already running for this attempt.";return;}
    questioned.add(mock.id);
    generate.disabled=true;
    status.textContent="Preparing the locked reflection and screenshots…";
    try {
      show(await generateFeedback(mock,questions,key,message=>{status.textContent=message;}));
      status.textContent="Remedial feedback is ready.";
    } catch(error) {
      status.textContent=`${error.message} Saved page readings can be reused when you retry.`;
    } finally {
      questioned.delete(mock.id);
      generate.disabled=false;
    }
  };
  return section;
}
