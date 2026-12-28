import {needsReview} from "../../mock-prep/forecast-release.js";
import {compareWorkload} from "./comparison.mjs";
import {archetypes, compareWithReference, distribution, levels, subjectNames} from "./reference.mjs";
import {verifyKey} from "./key.mjs";
import {shortestBlindRoute} from "./blind.mjs";
import {defectChecks} from "./defects.mjs";
import {scoreItem} from "./item.mjs";
import {retrieveReviewExamples} from "./retrieval.mjs";

export const SUBJECTS=["General Aptitude",...Object.values(subjectNames)];
const FORMATS=["MCQ","MSQ","NAT"];
const hardCodes=new Set(["ambiguity","missing-assumption","unjustified-range","invalid-options"]);
const sum=items=>items.reduce((a,b)=>a+b,0);

function structuralIssues(candidate) {
  const issues=[];
  const questions=Array.isArray(candidate.questions)?candidate.questions:[];
  if (candidate.durationMinutes!==180) issues.push("The standard sitting must be 180 minutes.");
  if (questions.length!==65) issues.push("Expected 65 questions.");
  if (sum(questions.map(q=>q?.marks||0))!==100) issues.push("Expected 100 marks.");
  const validNumbers=questions.every((q,index)=>q && q.number===index+1 &&
    typeof q.prompt==="string" && q.prompt.trim() && [1,2].includes(q.marks) &&
    FORMATS.includes(q.format) && SUBJECTS.includes(q.subject));
  if(!validNumbers) issues.push("Questions must be numbered consecutively with valid format, marks and subject.");
  if(validNumbers && questions.some((q,i)=>(i<10)!==(q.subject==="General Aptitude"))) {
    issues.push("General Aptitude must precede the DA section.");
  }
  const counts=(subject,marks)=>questions.filter(q=>q &&
    (subject==="GA") === (q.subject==="General Aptitude") && q.marks===marks).length;
  if(counts("GA",1)!==5 || counts("GA",2)!==5 || counts("DA",1)!==25 || counts("DA",2)!==30) {
    issues.push("The GA/DA one- and two-mark breakdown is wrong.");
  }
  return issues;
}

function poolBy(rows, key) {
  const groups=new Map();
  for(const row of rows) {
    const name=row[key];
    if(name) {
      if(!groups.has(name)) groups.set(name,[]);
      groups.get(name).push(row.number);
    }
  }
  return groups;
}

function validateTopicIndex(index, references) {
  const known=new Set(references.map(row=>row.id));
  const normalized=Object.create(null);
  for (const [label,ids] of Object.entries(index??{})) {
    const topic=label.trim().toLowerCase();
    if (!topic || Object.hasOwn(normalized,topic) || !Array.isArray(ids) ||
        ids.length!==new Set(ids).size || ids.some(id=>!known.has(id))) {
      throw Error("Invalid reference topic mapping for "+label);
    }
    normalized[topic]=ids;
  }
  return normalized;
}

export function evaluate(candidate, review, references, {earlier=[]}={}) {
  const blind=review?.protocol==="blind-v1";
  const scanned=references.filter(row=>row.officialKey.kind!=="marks-to-all");
  const topicIndex=blind?validateTopicIndex(review.topicIndex,scanned):{};
  const structural=structuralIssues(candidate);
  const findings=structural.map(detail=>({severity:"reject",axis:"exam realism",detail}));
  if(structural.length) return {paper:candidate.id,verdict:"reject",findings};
  const lookup=new Map();
  for(const item of review?.items||[]) {
    if(!candidate.questions.some(question=>question.number===item.number) || lookup.has(item.number)) {
      throw Error("Review contains a duplicate or unknown question "+item.number+".");
    }
    lookup.set(item.number,item);
  }
  const judged=candidate.questions.map(q=>{
    const item=lookup.get(q.number)||{};
    const key=verifyKey(q,item.verification);
    const route=blind?shortestBlindRoute(q,item.blindSolves):null;
    const checks=blind?defectChecks(q,item,key):null;
    if (checks) {
      for (const [code,result] of Object.entries(checks)) {
        if (result.answer===true) findings.push({severity:"reject",axis:"question quality",
          question:q.number,code,detail:result.evidence});
      }
      if (route.mismatches.length && key.status!=="incorrect") findings.push({
        severity:"revise",axis:"correctness",question:q.number,
        detail:"An adjudicated blind solution disagrees with the key. Resolve the conflict before release."
      });
    } else if(key.status==="incorrect") findings.push({severity:"reject",axis:"correctness",question:q.number,detail:key.reason});
    for(const defect of blind?[]:item.issues||[]){
      if(typeof defect.detail!=="string"||!defect.detail.trim()) throw Error("A question issue needs evidence.");
      findings.push({severity:hardCodes.has(defect.code)?"reject":"revise",axis:"question quality",question:q.number,detail:defect.detail});
    }
    if(!blind && item.syllabus?.status==="out") {
      findings.push({severity:"reject",axis:"syllabus fidelity",question:q.number,detail:item.syllabus.evidence});
    }
    const profile=blind?route.shortest??{}:item;
    const topicMatches=typeof item.topic==="string"?topicIndex[item.topic.trim().toLowerCase()]:undefined;
    const official=blind?retrieveReviewExamples(q,route.shortest,item.topic,scanned,topicMatches):[];
    const previous=blind?retrieveReviewExamples(q,route.shortest,item.topic,earlier):[];
    return {number:q.number,subject:q.subject,marks:q.marks,key,
      ...(blind?{blindRoute:route,defects:checks,retrieval:{official,earlier:previous},
        quality:scoreItem(q,route.complete?route.shortest:null,key.status==="verified"?item.verification:null,
          item,{topicIndex,official,earlier:previous})}:{}),
      level:(!blind||route.complete) && levels.includes(profile.level)?profile.level:null,
      archetype:(!blind||route.complete) && archetypes.includes(profile.archetype)?profile.archetype:null,
      signature:(!blind||route.complete) && profile.signature?profile.signature:null,
      burden:item.computationalBurden||null,
      seconds:Number.isFinite(item.estimatedSeconds)&&item.estimatedSeconds>0?item.estimatedSeconds:null,
      syllabus:["in","out"].includes(item.syllabus?.status)?item.syllabus.status:"unresolved",
      reviewedForDefects:blind?Object.values(checks).every(check=>check.answer!==null):item.reviewedForDefects===true};
  });
  const tally=key=>Object.fromEntries(["verified","incorrect","unresolved"].map(state=>
    [state,judged.filter(question=>question[key].status===state).length]));
  const correctness=tally("key");
  const syllabus={
    assessed:judged.filter(row=>row.syllabus!=="unresolved").length,
    outOfSyllabusMarks:sum(judged.filter(row=>row.syllabus==="out").map(row=>row.marks))
  };
  const da=judged.filter(row=>row.subject!=="General Aptitude");
  const levelCount=da.filter(row=>row.level).length;
  const archetypeCount=da.filter(row=>row.archetype).length;
  const profiles={
    levels:compareWithReference(da,references,"level",levels),
    archetypes:compareWithReference(da,references,"archetype",archetypes),
    burden:distribution(da,"burden",["low","medium","high"])
  };
  // The number of advanced routes remains visible even when no comparison was supplied.
  profiles.depth={
    reasoning:da.filter(row=>["D3","D4"].includes(row.level)).length,
    insight:da.filter(row=>row.level==="D4").length
  };
  if(blind && needsReview(candidate.id)) {
    if(review.comparison) {
      const benchmark=compareWorkload(candidate.questions,scanned,review.comparison);
      profiles.comparison=benchmark.profiles;
      profiles.observations=benchmark.observations;
      findings.push(...benchmark.findings);
    } else findings.push({severity:"revise",axis:"past-paper comparison",
      detail:"Two reviewers must rate the same mixed sample of technical and past questions."});
  }
  const repeatGroups=[...poolBy(da,"signature")].filter(([,numbers])=>numbers.length>=3)
    .map(([signature,questions])=>({signature,questions}));
  for(const group of repeatGroups) findings.push({severity:"revise",axis:"diversity",questions:group.questions,
    detail:"Repeated primary solution route: "+group.signature+"."});
  const covered=SUBJECTS.map(subject=>{
    const rows=judged.filter(row=>row.subject===subject);
    return {subject,questions:rows.length,marks:sum(rows.map(row=>row.marks)),levels:distribution(rows,"level",levels)};
  });
  for(const row of covered.filter(row=>!row.questions)) findings.push({severity:"revise",axis:"exam realism",
    detail:"No questions sample "+row.subject+"."});
  if(correctness.unresolved) findings.push({severity:"revise",axis:"correctness",
    detail:correctness.unresolved+" answer keys await independent verification."});
  if(syllabus.assessed!==65) findings.push({severity:"revise",axis:"syllabus fidelity",
    detail:(65-syllabus.assessed)+" questions still need prerequisite and syllabus review."});
  if(da.some(row=>!row.signature)) findings.push({severity:"revise",axis:"diversity",detail:"Primary solution routes are unrecorded for some DA questions."});
  if(levelCount!==55||archetypeCount!==55) findings.push({severity:"revise",axis:"cognitive fidelity",detail:"DA profiles are incomplete."});
  const trial=review?.timedTrial;
  const timed=trial?.participants>0&&Number.isFinite(trial.firstPassMinutes)&&trial.firstPassMinutes>0&&
    typeof trial.evidence==="string"&&Boolean(trial.evidence.trim());
  const timing={
    targetMinutes:[150,160],
    estimatedMinutes:judged.every(row=>row.seconds)?sum(judged.map(row=>row.seconds))/60:null,
    trial:timed?trial:null
  };
  if(!timed) findings.push({code:"missing-first-pass",severity:"revise",axis:"difficulty fidelity",detail:"No documented prepared-learner timing trial."});
  else if(trial.firstPassMinutes>160) findings.push({severity:"revise",axis:"exam realism",
    detail:"Observed first pass exceeded the design target. Check which items consumed the time."});
  if(judged.some(row=>!row.reviewedForDefects)) findings.push({severity:"revise",axis:"question quality",
    detail:"Some questions lack an adversarial review record."});
  if(blind && judged.some(row=>!row.blindRoute.complete)) findings.push({severity:"revise",
    axis:"cognitive fidelity",detail:"Some items lack three adjudicated blind attempts and a viable route."});
  if(blind && judged.some(row=>row.quality.assessed<75)) findings.push({severity:"revise",
    axis:"question quality",detail:"Some item quality ratings still lack evidence."});
  const formatCounts=distribution(candidate.questions,"format",FORMATS);
  return {paper:candidate.id,...(blind?{protocol:"blind-v1",formatCounts}:{}),verdict:findings.some(f=>f.severity==="reject")?"reject":findings.length?"revise":"accept",
    findings,correctness,syllabus,profiles,timing,covered,repeatGroups,questions:judged,
    reviewCoverage:{levelCount,archetypeCount,signatures:da.filter(row=>row.signature).length}};
}
