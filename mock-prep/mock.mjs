import {sharedFeedback,renderFeedback} from "./feedback.mjs?v=5";
import {wholeSheetPanel} from "./whole-sheet.mjs";
import {legacyToken,mockRequest,syncAnswerSheet} from "./capture.mjs";
import {version, timedMocks, tutorLink, storageKey, subjects, kinds, newMock, freeze, validateSnapshot, validateMark, summary, readBackup} from "./model.mjs";
import {paper as mockOneQuestions} from "./mock-01/paper.mjs";
import {paper as mockTwoQuestions} from "./mock-02/paper.mjs";
import {paper as mockThreeQuestions} from "./mock-03/paper.mjs";
import {paper as mockFourQuestions} from "./mock-04/paper.mjs";
import {paper as mockFiveQuestions} from "./mock-05/paper.mjs";
import {paper as mockSixQuestions} from "./mock-06/paper.mjs";
import {paper as mockSevenQuestions} from "./mock-07/paper.mjs";
import {gradeQuestion,validNumeric} from "./mock-01/scoring.mjs";
import {readMockProgress, repairPlan} from "./hub-state.mjs";
import {attachedBeforeLock, createWorkingFile, exportWorkingFiles, importWorkingFiles,
  removeWorkingFile, saveWorkingFiles, workingForMock, workingQuestions} from "./working.mjs";

const $=id=>document.getElementById(id);
const documentState={version,mocks:[]};
let selectedId="", question=1;
const expandedQuestions=new Set();
const timedQuestions = {
  "gate-da-mock-01":mockOneQuestions,
  "gate-da-mock-02":mockTwoQuestions,
  "gate-da-mock-03":mockThreeQuestions,
  "gate-da-mock-04":mockFourQuestions,
  "gate-da-mock-05":mockFiveQuestions,
  "gate-da-mock-06":mockSixQuestions,
  "gate-da-mock-07":mockSevenQuestions
};
const timedMaterials = {
  "gate-da-mock-01":{key:()=>import("./mock-01/key.mjs"),tags:()=>import("./mock-01/tags.mjs")},
  "gate-da-mock-02":{key:()=>import("./mock-02/key.mjs"),tags:()=>import("./mock-02/tags.mjs")},
  "gate-da-mock-03":{key:()=>import("./mock-03/key.mjs"),tags:()=>import("./mock-03/tags.js")},
  "gate-da-mock-04":{key:()=>import("./mock-04/key.mjs"),tags:()=>import("./mock-04/tags.js")},
  "gate-da-mock-05":{key:()=>import("./mock-05/key.mjs"),tags:()=>import("./mock-05/tags.js")},
  "gate-da-mock-06":{key:()=>import("./mock-06/key.mjs"),tags:()=>import("./mock-06/tags.js")},
  "gate-da-mock-07":{key:()=>import("./mock-07/key.mjs"),tags:()=>import("./mock-07/tags.js")}
};
const answerKeys = new Map();
const reviewsInProgress = new Set();
const reviewErrors = new Map();
let lastSaved=null;
let storageAvailable=true;
let hasStorageConflict=false;

function element(tag,text,attrs={}) {
  const e=document.createElement(tag);
  if(text) e.textContent=text;
  for(const [key,value] of Object.entries(attrs)) e.setAttribute(key,value);
  return e;
}
function status(message,problem=false) {
  const bar=$("status");
  bar.textContent=message;
  bar.classList.toggle("error",problem);
}
function handleStorageError(error) {
  storageAvailable=false;
  status(error+" Download a backup before closing this page.",true);
}
try {
  lastSaved=localStorage.getItem(storageKey);
  if(lastSaved) documentState.mocks=readBackup(JSON.parse(lastSaved));
} catch(error) {
  handleStorageError("Could not read the saved mock logs.");
  hasStorageConflict=lastSaved!==null;
}
function save(message="Draft saved.") {
  try {
    if (hasStorageConflict || localStorage.getItem(storageKey)!==lastSaved) {
      hasStorageConflict=true;
      handleStorageError("The saved log changed in another tab or could not be read.");
      return false;
    }
    const encoded=JSON.stringify(documentState);
    localStorage.setItem(storageKey,encoded);
    lastSaved=encoded;
    storageAvailable=true;
    status(message);
    return true;
  } catch (error) {
    handleStorageError("Could not save to this browser.");
    return false;
  }
}
function active() { return documentState.mocks.find(mock=>mock.id===selectedId); }
function openMock(id,number=1) {
  selectedId=id;
  question=number;
  render();
}
function refreshPicker() {
  const picker=$("mock-picker");
  const ordered=[...documentState.mocks].sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt.localeCompare(a.createdAt));
  picker.replaceChildren(new Option("Choose a mock",""),...ordered.map(mock=>new Option(mock.date+" · "+mock.title,mock.id)));
  picker.value=selectedId;
  $("download").disabled=!ordered.length;
}

function labeledInput(title, key, value, options) {
  const label=element("label");
  const name=element("span",title,{id:"label-"+key});
  label.append(name);
  let field;
  if (Array.isArray(options)) {
    field=element("select");
    field.replaceChildren(...options.map(([id,label])=>new Option(label,id)));
  } else if (options.area) {
    field=element("textarea","",{maxlength:1200,rows:2});
  } else {
    field=element("input","",{maxlength:options.max || 200});
    if (options.placeholder) field.placeholder=options.placeholder;
  }
  field.name=key;
  field.setAttribute("aria-labelledby",name.id);
  field.value=value;
  label.append(field);
  return {label,field};
}
const choices=(prompt, options)=>[["",prompt],...options];
function button(label,action,quiet=true) {
  const node=element("button",label,{type:"button",class:quiet?"quiet":""});
  node.addEventListener("click",action);
  return node;
}
function heading(text) {
  return element("h3",text,{"id":"question-heading","tabindex":"-1"});
}
function questionControls(mock, valid) {
  const area=element("div","",{class:"questions","aria-label":"Question navigation"});
  for(const row of mock.rows) {
    const done=mock.snapshot?Object.hasOwn(mock.marked,row.number):!valid.has(row.number);
    const item=button(String(row.number),()=>{
      openMock(mock.id,row.number);
      $("question-heading").focus();
    });
    item.setAttribute("aria-label","Question "+row.number+(done?", recorded":""));
    item.dataset.number=row.number;
    item.dataset.done=done;
    item.setAttribute("aria-current",String(row.number===question));
    area.append(item);
  }
  return area;
}
function questionText(question) {
  const content=[element("p",question.prompt,{class:"worked-prompt"})];
  if(question.options) {
    const options=element("ol","",{type:"A"});
    for(const option of question.options) options.append(element("li",option));
    content.push(options);
  }
  return content;
}
function questionPreview(mock,row) {
  const prompt=element("div","",{class:"log-prompt"});
  prompt.append(...questionText(timedQuestions[mock.paper][row.number-1]));
  return prompt;
}
function draftCard(mock, row) {
  const card=element("div");
  card.append(heading("Question "+question));
  if(mock.paper) card.append(questionPreview(mock,row));
  card.append(element("p",mock.paper?
    "Add your confidence and what you tried before looking at the key. Your original answers are already filled in.":
    "Record what you did during the mock. If you cannot identify a topic yet, write Unknown."));
  const fields=element("div","",{class:"fields"});
  const configs=[
    ["Subject","subject",choices("Choose a subject",subjects.map(s=>[s,s]))],
    ["Topic","topic",{placeholder:"e.g. Conditional probability"}],
    ["What did you do?","action",choices("Choose one",[["answered","Answered"],["skipped","Skipped"]])],
    ["Your answer","answer",{placeholder:"Choice letters or numeric answer"}],
    ["Time source","timing",choices("Choose one",[["exact","Recorded"],["estimate","Estimated"],...(mock.paper?[["recorded-in-aleph","Active time in Aleph"]]:[]),["unknown","I don’t know"]])],
    ["Time taken","time",{placeholder:"e.g. 95 seconds or 1:35"}],
    ["How sure were you?","confidence",choices("Choose one",[["sure","Sure"],["unsure","Unsure"],["guessing","Guessing"]])],
    ["What did you try?","note",{area:true}]
  ];
  const rowFields={};
  for (const [label,key,options] of configs) {
    const controls=labeledInput(label,key,row[key],options);
    rowFields[key]=controls;
    if(mock.paper && !["confidence","note"].includes(key)) {
      controls.field.disabled=controls.field.tagName==="SELECT";
      controls.field.readOnly=controls.field.tagName!=="SELECT";
    }
    if(key==="note") controls.label.classList.add("wide");
    fields.append(controls.label);
    controls.field.addEventListener("input",()=>{
      row[key]=controls.field.value;
      showRelevant();
      save();
      refreshDraftSummary(mock);
    });
  }
  function showRelevant() {
    rowFields.answer.label.hidden=row.action==="skipped";
    rowFields.confidence.label.hidden=row.action==="skipped";
    rowFields.time.label.hidden=row.timing==="unknown";
    rowFields.note.label.firstChild.textContent =
      row.action==="skipped"?"Why did you skip? (optional)":
        row.confidence==="unsure" || row.confidence==="guessing"?"What did you try? (required when unsure or guessing)":"What did you try? (optional)";
  }
  showRelevant();
  card.append(fields);
  return card;
}
function refreshDraftSummary(mock) {
  const incomplete=new Set(validateSnapshot(mock.rows).map(item=>item.number));
  $("progress").textContent=(mock.rows.length-incomplete.size)+" / "+mock.rows.length+" questions ready to save.";
  for (const item of $("workspace").querySelectorAll("[data-number]")) {
    const done=!incomplete.has(Number(item.dataset.number));
    item.dataset.done=done;
    item.setAttribute("aria-label","Question "+item.dataset.number+(done?", recorded":""));
  }
}

const formatted=n=>Number(n.toFixed(3)).toString();
function facts(pairs, className) {
  const list=element("dl","",{class:className});
  for (const [label,value] of pairs) {
    const item=element("div");
    item.append(element("dt",label),element("dd",String(value)));
    list.append(item);
  }
  return list;
}
function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  element("a","",{href:url,download:filename}).click();
  setTimeout(()=>URL.revokeObjectURL(url), 1000);
}
function openWorkingFile(file) {
  const url=URL.createObjectURL(file.blob);
  element("a","",{href:url,target:"_blank",rel:"noopener"}).click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
let refreshWorkingPanel;
function workingPanel(mock,row) {
  const panel=element("div","",{class:"working-panel"});
  panel.append(element("h4","Worked solutions and scratch work"));
  const filesArea=element("div");
  const result=element("p","",{role:"status",class:"muted"});
  const form=element("form","",{class:"working-form"});
  const questionList=labeledInput("Questions in the file","working-questions",String(row.number),{max:450,placeholder:"e.g. 2, 5–8"});
  questionList.field.required=true;
  const fileField=element("input","",{type:"file",name:"working-file",multiple:"",accept:".pdf,.jpg,.jpeg,.png,.webp"});
  const fileLabel=element("label",mock.snapshot?"Screenshots or files to add after locking":"Original working (screenshots, photos or PDF)");
  fileLabel.append(fileField);
  const attach=element("button","Attach working",{type:"submit"});
  form.append(questionList.label,fileLabel,attach);
  panel.append(element("p",mock.snapshot
    ?"Compare your working with the key. New attachments are marked as added after the reflection was locked."
    :"Attach the steps you actually wrote during the mock. One file can cover several questions. Attachments are optional."),
    form,result,filesArea);
  const paste=element("button","Paste screenshots here",{type:"button",class:"quiet"});
  paste.title="Focus this button and use your normal paste shortcut.";
  paste.onclick=()=>{result.textContent="Use your normal paste shortcut here."};
  form.append(paste);
  let generation=0;
  async function refresh() {
    const token=++generation;
    try {
      const files=await workingForMock(mock.id);
      if (token!==generation) return;
      const matching=files.filter(file=>file.questions.includes(row.number));
      filesArea.replaceChildren(element("p",`Q${row.number} · ${matching.length} attached ${matching.length===1?"file":"files"}`,{class:"muted"}));
      if (matching.length) {
        const list=element("ul","",{class:"working-files"});
        for (const file of matching) {
          const before=attachedBeforeLock(mock,file);
          const item=element("li");
          item.append(element("strong",file.name),element("p",file.questions.map(n=>`Q${n}`).join(", ")+
            (before?" · Added before locking":" · Added after locking"),{class:"muted"}));
          item.append(button("Open "+file.name,()=>openWorkingFile(file)));
          if (!mock.snapshot || !before) item.append(button("Remove "+file.name,async()=>{
            if (!window.confirm("Remove this file from the reflection log?")) return;
            try {
              const current=readBackup(JSON.parse(localStorage.getItem(storageKey))).find(saved=>saved.id===mock.id);
              if(current?.snapshot && attachedBeforeLock(current,file)) {
                throw new Error("This file is part of the locked reflection. Reload to review it.");
              }
              await removeWorkingFile(file.id);
              result.textContent="Attachment removed.";
              refreshWorkingPanel?.();
            } catch(error) {result.textContent=error.message;}
          }));
          list.append(item);
        }
        filesArea.append(list);
      }
      if (files.length) {
        const pack=button("Download this review with working",async()=>{
          pack.disabled=true;
          try {
            const working=await exportWorkingFiles(await workingForMock(mock.id));
            downloadJson({version,mocks:[mock],working},"aleph-mock-working-bundle.json");
          } catch(error) {result.textContent="Could not export working: "+error.message;}
          finally {pack.disabled=false;}
        });
        filesArea.append(pack,element("p",`${files.length} ${files.length===1?"file":"files"} across this mock. The bundle includes your log and files. Share it with your mentor to open in Aleph.`,{class:"muted"}));
      }
    } catch {
      if (token===generation) result.textContent="This browser could not open saved working files.";
    }
  }
  async function attachFiles(files) {
    if(!files.length || attach.disabled) return;
    attach.disabled=true;
    try {
      const questions=workingQuestions(questionList.field.value,mock.rows.length);
      let count=0;
      const errors=[];
      for(const file of files) {
        try {
          const evidence=await createWorkingFile(mock.id,file,questions);
          count+=await saveWorkingFiles(mock.id,[evidence]);
        } catch(error) {errors.push(error.name==="QuotaExceededError"
          ? "This browser ran out of storage."
          : file.name+": "+error.message);}
      }
      fileField.value="";
      result.textContent=[count?`${count} ${count===1?"file":"files"} attached in this browser.`:"",...errors].filter(Boolean).join(" ");
      refreshWorkingPanel?.();
    } catch(error) {result.textContent=error.message;}
    finally {attach.disabled=false;}
  }
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if(!fileField.files.length) {result.textContent="Choose one or more screenshots or files.";return;}
    void attachFiles([...fileField.files]);
  });
  paste.addEventListener("paste",event=>{
    const files=[...(event.clipboardData?.files??[])].filter(file=>file.type.startsWith("image/"));
    if(!files.length) {result.textContent="Copy a screenshot first, then paste it here.";return;}
    event.preventDefault();
    void attachFiles(files);
  });
  refreshWorkingPanel=refresh;
  refresh();
  return panel;
}

function scoringCard(mock,row) {
  const card=element("div");
  const previous=mock.marked[row.number];
  const current=previous ? {...previous} :
    {status:"scored",possible:"",earned:row.action==="skipped"?"0":"",coverage:"",kind:"",note:""};
  delete current.automatic;
  card.append(heading("Question "+question),element("p","Your record from before you opened the solutions."),
    facts([
      ["Subject",row.subject],["Topic",row.topic],["Answer",row.action==="skipped"?"Skipped":row.answer],
      ["Time",row.timing==="unknown"?"Unknown":row.time+(row.timing==="recorded-in-aleph"?" s · active time in Aleph":row.timing==="exact"?" · recorded":" · estimated")],
      ["Confidence",row.confidence||"—"],["Your approach",row.note||"—"]
    ],"facts"));
  if(mock.paper) {
    card.append(questionPreview(mock,row));
    if(previous) card.append(element("p","Scored "+previous.earned+" / "+previous.possible+"."));
    card.append(element("a","Open diagnostic tutor",{href:tutorLink(mock.paper,mock.id,row.number)}));
    return card;
  }
  card.append(workingPanel(mock,row));
  const form=element("form","",{class:"fields marking"});
  form.append(element("p","Compare with the official result. You can enter fractions such as −1/3 for negative marks.",{class:"wide"}));
  form.append(element("p","Find the first step that went wrong. A wrong idea or rule points to a knowledge gap. A sound setup followed by an arithmetic error points to an execution slip. Choose Cause uncertain if the working does not show what happened.",{class:"wide"}));
  const configs=[
    ["Result","status",[["scored","Use official marks"],["void","Withdrawn or void"]]],
    ["Marks available","possible",{max:80,placeholder:"e.g. 2"}],
    ["Marks earned","earned",{max:80,placeholder:"e.g. -2/3"}],
    ["Had you covered the topic?","coverage",choices("Choose one",[
      ["covered","Covered"],["not-yet-covered","Not yet covered"],["unknown","Unknown"]
    ])],
    ["Why were marks lost?","kind",choices("Choose if marks were lost",Object.entries(kinds))],
    ["First incorrect step and evidence","note",{area:true}]
  ];
  const markFields={};
  for(const [label,key,options] of configs) {
    const controls=labeledInput(label,key,current[key],options);
    markFields[key]=controls;
    if (key==="note") controls.label.classList.add("wide");
    if (key==="earned" && row.action==="skipped") controls.field.readOnly=true;
    form.append(controls.label);
    controls.field.addEventListener("input",()=>{
      current[key]=controls.field.value;
      sync();
    });
  }
  function sync(){
    const voided=current.status==="void";
    for (const key of ["possible","earned","coverage","kind","note"]) markFields[key].label.hidden=voided;
    if(!voided) markFields.kind.label.hidden=current.coverage==="not-yet-covered";
  }
  sync();
  const submit=element("button",previous?"Update official marks":"Save official marks",{type:"submit"});
  form.append(submit);
  form.addEventListener("submit",event=>{
    event.preventDefault();
    try {
      const submitted = Object.fromEntries(new FormData(form));
      validateMark(row,submitted);
      mock.marked[row.number]=submitted;
      if(!mock.repairReadyAt && repairPlan(mock)?.priorities.length) mock.repairReadyAt=new Date().toISOString();
      render();
      save("Official marks saved. The pre-solution log is unchanged.");
      $("question-heading").focus();
    } catch(error) {
      status("Q"+row.number+": "+error.message,true);
    }
  });
  card.append(form);
  return card;
}
function scorecard(mock) {
  const card=element("section");
  card.append(element("h2","What the official marks show"));
  const score=summary(mock);
  card.append(element("p",score.reviewed+" / "+mock.rows.length+
    " questions marked. Totals cover the questions marked so far. Withdrawn questions are excluded."));
  if (score.reviewed>score.voided) card.append(facts([
    ["Marks earned",formatted(score.earned)+" / "+formatted(score.possible)],
    ["Marks lost",formatted(score.lost)],["Negative deductions",formatted(score.penalties)],
    ["Loss on material not yet covered",formatted(score.uncovered)]
  ],"totals"));
  for (const [label,group] of [["Marks lost by subject",score.bySubject],["Marks lost by cause",score.byKind]]) {
    if(!Object.keys(group).length) continue;
    const items=Object.entries(group).sort((a,b)=>b[1]-a[1]);
    card.append(element("h3",label),facts(items.map(([key,value])=>[key,formatted(value)]),"totals"));
  }
  if (score.retest.length) {
    card.append(element("h3","Day 3 retest list"),
      element("p","Redo these answered questions without notes. The list includes partial-credit answers."),
      element("p",score.retest.map(number=>"Q"+number).join(", ")));
  }
  card.append(element("p","Marks lost means available minus earned. Negative deductions are already included in that total.",{class:"muted"}));
  return card;
}
async function scoreTimedReview(mock) {
  if (reviewsInProgress.has(mock.id) || !mock.snapshot) return;
  reviewsInProgress.add(mock.id);
  reviewErrors.delete(mock.id);
  try {
    if (!answerKeys.has(mock.paper)) {
      const {key}=await timedMaterials[mock.paper].key();
      answerKeys.set(mock.paper,key);
    }
    const key=answerKeys.get(mock.paper);
    const previous=mock.marked;
    const next={...previous};
    for (const row of mock.rows) {
      if (Object.hasOwn(next,row.number)) continue;
      const question=timedQuestions[mock.paper][row.number-1];
      const answer=row.action==="skipped" ? undefined :
        question.type==="NAT" ? row.answer : row.answer.split("");
      const grade=gradeQuestion(question,key[row.number-1].answer,answer);
      next[row.number]={status:"scored",possible:String(question.marks),earned:grade.earned,
        coverage:"unknown",kind:"uncertain",note:"",automatic:true};
    }
    if (Object.keys(next).length!==Object.keys(previous).length) {
      const oldScoredAt=mock.scoredAt;
      mock.marked=next;
      mock.scoredAt=new Date().toISOString();
      if (!save("Mock scored. Open the diagnostic tutor to review the missed questions.")) {
        mock.marked=previous;
        if (oldScoredAt) mock.scoredAt=oldScoredAt;
        else delete mock.scoredAt;
        throw Error("Aleph couldn’t save the scores. Reload and try again.");
      }
    }
  } catch(error) {
    reviewErrors.set(mock.id,error.message);
  } finally {
    reviewsInProgress.delete(mock.id);
    if (active()?.id===mock.id) render();
  }
}
function timedReview(mock){
  const card=element("div");
  const failure=reviewErrors.get(mock.id);
  if (failure) {
    card.append(element("p",failure,{role:"alert"}),button("Retry scoring",()=>{
      void scoreTimedReview(mock);
      render();
    },false));
  } else if (answerKeys.has(mock.paper) && Object.keys(mock.marked).length===mock.rows.length) {
    card.append(element("p","Your scorecard is ready. Work through the missed questions with the diagnostic tutor before opening the solutions."));
    card.append(element("a","Start diagnostic tutor",{href:tutorLink(mock.paper,mock.id),class:"button"}));
    const archive=element("details");
    archive.append(element("summary","Previously saved answer-sheet feedback"));
    const output=element("div","",{role:"status"});
    const load=button("Load archived feedback",async()=>{
      try {
        const report=await sharedFeedback(mock.paper,mock.id);
        output.replaceChildren(report?renderFeedback(report):element("p","No earlier feedback was saved."));
      } catch (error) {output.textContent=error.message;}
    });
    archive.append(load,output);
    card.append(archive);
  } else {
    card.append(element("p","Scoring your locked reflection…",{role:"status"}));
    if (!reviewsInProgress.has(mock.id)) queueMicrotask(()=>scoreTimedReview(mock));
  }
  return card;
}
function saveWholeReflection(mock,{note,answers}) {
  const questions=timedQuestions[mock.paper];
  const patched={...mock,examReflection:note,rows:mock.rows.map(row=>{
    const answer=answers?answers[row.number]??"":row.answer;
    return {...row,answer,action:answer?"answered":"skipped",timing:row.timing||"unknown",
      confidence:answer?(row.confidence||"not-recorded"):""};
  })};
  if(answers) {
    patched.sheetOnly=true;
    patched.sheetChoices=questions.filter(q=>q.type!=="NAT").map(q=>q.number);
  }
  const locked=freeze(patched);
  const previous=documentState.mocks;
  documentState.mocks=previous.map(item=>item===mock?locked:item);
  if(!save("Original answers saved. Aleph will score them and open the diagnostic tutor.")) {
    documentState.mocks=previous;
    return;
  }
  render();
  if(locked.sheetOnly) void syncAnswerSheet(locked).then(({receivedAt})=>{
    locked.sheetSynced=receivedAt;
    save("Confirmed answers and score saved in Aleph.");
  }).catch(()=>{});
}

function render() {
  refreshPicker();
  const root=$("workspace");
  root.replaceChildren();
  refreshWorkingPanel=null;
  const mock=active();
  if(!mock) return;
  const row=mock.rows[question-1];
  const incomplete=new Set(validateSnapshot(mock.rows).map(item=>item.number));
  const section=element("section");
  section.append(element("h2",mock.title),
    element("p",mock.date+(mock.provider?" · "+mock.provider:"")));
  if(mock.paper) {
    const sheet=wholeSheetPanel(mock,timedQuestions[mock.paper],{
      saveNote(field,note) {
        const previous=mock[field];
        mock[field]=note;
        if(!save("Whole-mock note saved.")) mock[field]=previous;
      },
      lock:input=>saveWholeReflection(mock,input)
    });
    section.append(sheet);
  }
  if(mock.paper && !mock.sheetOnly && !mock.snapshot && mock.rows.every(row=>row.action==="skipped")) {
    const notice=element("p","This sitting was submitted without any answers. If you meant to sit the exam, ");
    notice.append(element("a","check the timed exam page",{href:timedMocks[mock.paper].url}),document.createTextNode(" before locking this log."));
    section.append(notice);
  }
  if(mock.snapshot) {
    section.append(element("p",mock.paper?"Original answers saved. Aleph scores the attempt automatically.":"Pre-solution log saved. Add official marks and any recollections below."));
    if(mock.paper) section.append(timedReview(mock));
  } else {
    section.append(element("p","",{id:"progress","aria-live":"polite"}));
  }
  const detail=mock.paper?element("details"):section;
  if(mock.paper) {
    detail.append(element("summary","Original question records"));
    const questionPdf=timedMocks[mock.paper]?.questionPdf;
    if(questionPdf && (!mock.sheetOnly || mock.snapshot)) {
      const download=element("a","Download question paper (PDF)",{href:questionPdf,download:""});
      const actions=element("p");
      actions.append(download);
      detail.append(actions);
    }
    detail.open=expandedQuestions.has(mock.id)||new URLSearchParams(location.search).has("question");
    detail.addEventListener("toggle",()=>{
      if(!detail.isConnected) return;
      if(detail.open) expandedQuestions.add(mock.id);
      else expandedQuestions.delete(mock.id);
    });
    section.append(detail);
  }
  detail.append(questionControls(mock,incomplete),mock.snapshot?scoringCard(mock,row):draftCard(mock,row));
  if(!mock.snapshot && !mock.paper) detail.append(workingPanel(mock,row));
  const nav=element("div","",{class:"navigation"});
  if(question>1) nav.append(button("Previous question",()=>openMock(mock.id,question-1)));
  if(question<mock.rows.length) nav.append(button("Next question",()=>openMock(mock.id,question+1)));
  if(!mock.snapshot) {
    nav.append(button("Next unfinished question",()=>{
      const unfinished=validateSnapshot(mock.rows);
      if(!unfinished.length) {status("All questions are ready. Save the pre-solution log before looking at solutions.");return;}
      const next=unfinished.find(item=>item.number>question) || unfinished[0];
      openMock(mock.id,next.number);
    }));
    const lock=element("details");
    lock.append(element("summary","Save the pre-solution log"),
      element("p","Do this before opening solutions. Saving locks your original answers, confidence, timing, notes and pre-lock attachments. You can add official marks and later working separately."),
      button("Lock original answers and notes",()=>{
        const next=validateSnapshot(mock.rows)[0];
        if(next){
          openMock(mock.id,next.number);
          status("Q"+next.number+": "+next.problem,true);
          return;
        }
        const locked=freeze(mock);
        const previous=documentState.mocks;
        documentState.mocks=previous.map(item=>item.id===mock.id?locked:item);
        if(save("Pre-solution log saved. You can now add official marks.")) render();
        else documentState.mocks=previous;
      },false));
    detail.append(nav,lock);
  } else {
    detail.append(nav);
  }
  root.append(section);
  if (mock.snapshot) root.append(scorecard(mock));
  else refreshDraftSummary(mock);
}
$("mock-picker").addEventListener("change",event=>openMock(event.target.value));
$("new-mock").elements.date.value=new Intl.DateTimeFormat("en-CA",{
  timeZone:"America/Toronto",year:"numeric",month:"2-digit",day:"2-digit"
}).format();
$("new-mock").addEventListener("submit",event=>{
  event.preventDefault();
  if(documentState.mocks.length>=100) {
    status("This workspace holds up to 100 mocks. Download your backup before starting another archive.",true);
    return;
  }
  const form=event.currentTarget;
  const input=Object.fromEntries(new FormData(form));
  if(!input.submitted) return;
  try {
    const mock=newMock({...input,count:Number(input.count)});
    documentState.mocks.push(mock);
    $("new-panel").open=false;
    form.elements.title.value="";
    openMock(mock.id);
    save("Mock draft created.");
  } catch(error) {status(error.message,true);}
});
$("download").addEventListener("click",()=>downloadJson(documentState,"aleph-mock-review-backup.json"));
$("restore").addEventListener("change",async event=>{
  const file=event.target.files?.[0];
  if(!file) return;
  let logSaved=false;
  try {
    const payload=JSON.parse(await file.text());
    const incoming=readBackup(payload);
    const working=await importWorkingFiles(payload.working,incoming);
    const existing=new Set(documentState.mocks.map(mock=>mock.id));
    const added=incoming.filter(mock=>!existing.has(mock.id));
    if (documentState.mocks.length+added.length>100) throw new Error("Restoring this backup would exceed 100 mocks.");
    const previous=documentState.mocks;
    if (added.length) {
      documentState.mocks=[...previous,...added];
      if (!save("Mock log restored.")) {
        documentState.mocks=previous;
        return;
      }
      logSaved=true;
    }
    const files=working.length?await saveWorkingFiles(incoming[0].id,working):0;
    if (added.length || working.length) openMock((added[0] ?? incoming[0]).id,working[0]?.questions[0] ?? 1);
    const logsLabel=added.length===1?"mock log":"mock logs";
    const filesLabel=files===1?"working file":"working files";
    status(`${added.length} ${logsLabel} and ${files} ${filesLabel} restored. Existing copies were kept.`);
  } catch(error) {
    status((logSaved?"The log was restored. Could not restore its files: ":"Could not restore backup: ")+error.message,true);
    render();
  } finally {event.target.value="";}
});
const request = new URLSearchParams(location.search);
const requestedMock = documentState.mocks.find(mock=>mock.id===request.get("mock"));
const externalImport = request.get("external")==="1";
const sheetEntry=request.get("sheet")==="1";
let progress;
try {progress=readMockProgress(localStorage);} catch {progress={};}

const requestedPaper=Object.hasOwn(timedMocks,request.get("paper")) ? request.get("paper") : "gate-da-mock-01";
const timedProgress=progress.papers?.[requestedPaper] ?? {};
async function openSheet() {
  const exact=request.get("mock");
  let local=exact?requestedMock:timedProgress.gateLog ||
    [...documentState.mocks].reverse().find(mock=>mock.paper===requestedPaper);
  if(!local || (!exact && !local.snapshot && local.sheetOnly && timedProgress.gateSubmitted)) {
    $("log-library").hidden=false;
    $("awaiting-submission").hidden=true;
    $("new-panel").open=false;
    status("Opening the answer sheet workspace…");
    let sitting=timedProgress.gateSubmitted&&(!exact||exact===timedProgress.gate.id)?timedProgress.gate:null;
    if(!sitting) {
      try {
        ({attempt:sitting}=await mockRequest("restore",{paperId:requestedPaper,token:legacyToken(requestedPaper),
          ...(exact?{attemptId:exact}:{})}));
      } catch {}
    }
    if(exact&&!sitting) throw Error("This attempt is not available in this browser. Open its synced receipt, then retry.");
    const {tags}=await timedMaterials[requestedPaper].tags();
    const date=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Toronto",year:"numeric",month:"2-digit",day:"2-digit"})
      .format(sitting?.started??sitting?.finished??Date.now());
    local=documentState.mocks.find(mock=>mock.id===sitting?.id);
    if(!local) {
      local=newMock({title:timedMocks[requestedPaper].title,provider:"Aleph",date,count:65},sitting?.id);
      local.paper=requestedPaper;
      local.sheetOnly=!sitting||sitting.source==="answer-sheet";
      for(const row of local.rows) {
        const actual=sitting?.answers?.[row.number];
        const answer=Array.isArray(actual)?actual.join(""):validNumeric(actual)?actual:"";
        const ms=sitting?.times?.[row.number];
        Object.assign(row,{subject:tags[row.number-1].subject,topic:tags[row.number-1].skill,
          answer,action:answer?"answered":"skipped",timing:ms?"recorded-in-aleph":"unknown",
          time:ms?String(Math.floor(ms/1000)):""});
      }
      if(sitting?.source==="answer-sheet") {
        local.sheetChoices=timedQuestions[requestedPaper].filter(q=>q.type!=="NAT").map(q=>q.number);
        local=freeze(local,new Date(sitting.finished).toISOString());
        local.sheetSynced=sitting.sharedReceipt;
      }
      if(documentState.mocks.length>=100) throw Error("The mock archive is full.");
      documentState.mocks.push(local);
      if(!save("Answer sheet workspace ready.")) documentState.mocks.pop();
    }
  }
  $("awaiting-submission").hidden=true;
  $("log-library").hidden=false;
  $("new-panel").open=false;
  openMock(local.id);
}

if (sheetEntry) {
  openSheet().catch(error=>status("Could not open the answer sheet workspace. "+error.message,true));
} else if (!request.has("mock") && !externalImport && timedProgress.gateSubmitted && !timedProgress.gateLog) {
  location.replace(timedMocks[requestedPaper].url+"&review=1");
} else {
  if (documentState.mocks.length) {
    $("new-panel").open=externalImport;
    selectedId=(requestedMock || timedProgress.gateLog || documentState.mocks.at(-1)).id;
  }
  const visible=Boolean(documentState.mocks.length || externalImport);
  $("awaiting-submission").hidden=visible;
  $("log-library").hidden=!visible;
  const requestedQuestion=Number(request.get("question"));
  if (requestedMock && Number.isInteger(requestedQuestion) && requestedQuestion>=1 &&
      requestedQuestion<=requestedMock.rows.length) question=requestedQuestion;
  render();
  if (requestedMock) $("question-heading").scrollIntoView();
}
if (!storageAvailable) status("Browser storage could not be read. Download a backup before leaving this page.",true);
