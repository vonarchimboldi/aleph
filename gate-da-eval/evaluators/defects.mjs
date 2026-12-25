import {questionFingerprint, validateOptions} from "./key.mjs";

export const rejectCodes=[
  "wrong-key","ambiguity","missing-assumption","out-of-syllabus",
  "multiple-correct-mcq","unjustified-range","invalid-options"
];

export function defectChecks(question, item, key) {
  const applicable=rejectCodes.filter(code=>
    (code!=="multiple-correct-mcq" || question.format==="MCQ") &&
    (code!=="unjustified-range" || question.format==="NAT"));
  const checks=Object.fromEntries(applicable.map(code=>[code,{answer:null}]));
  const record=(code,answer,evidence)=>{
    if (checks[code] && checks[code].answer!==true && typeof evidence==="string" && evidence.trim()) {
      checks[code]={answer,evidence};
    }
  };
  if (item.defectReview?.fingerprint===questionFingerprint(question)) {
    for (const [code,result] of Object.entries(item.defectReview.checks??{})) {
      if (typeof result?.answer==="boolean") record(code,result.answer,result.evidence);
    }
  }
  // These decisions use independent or executable evidence, not the wording judge.
  const invalid=validateOptions(question);
  record("invalid-options",Boolean(invalid),invalid||"The response options passed format validation.");
  if (key.status==="incorrect") record(key.code??"wrong-key",true,key.reason);
  if (key.status==="verified") {
    record("wrong-key",false,key.reason);
    record("multiple-correct-mcq",false,key.reason);
    record("unjustified-range",false,key.reason);
  }
  if (item.syllabus?.status==="out") record("out-of-syllabus",true,item.syllabus.evidence);
  if (item.syllabus?.status==="in") record("out-of-syllabus",false,item.syllabus.evidence);
  return checks;
}
