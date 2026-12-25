import {createHash} from "node:crypto";

const decimal=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
export const validNumber=x=> typeof x==="number"?Number.isFinite(x):
  typeof x==="string" && decimal.test(x) && Number.isFinite(Number(x));
const nonblank=x=>typeof x==="string"&&Boolean(x.trim());
const sameSet=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every(value=>b.includes(value));

export function questionFingerprint(item) {
  // A changed answer key can still be tested against the same independent solution.
  const content=[item.format,item.marks,item.prompt,item.options];
  return createHash("sha256").update(JSON.stringify(content)).digest("hex");
}

export function validateOptions({format,options}) {
  if(format==="NAT") return options===undefined?"":"A numerical response must not supply choice options.";
  if(!Array.isArray(options)||options.length!==4||
     options.some(option=>typeof option!=="string"||!option.trim())||
     new Set(options.map(o=>o.trim().toLowerCase().replace(/\s+/g," "))).size!==4) return "Choice options must be distinct and nonempty.";
  return "";
}

export function validateKeyShape(item) {
  const {format,key}=item;
  const invalidOptions=validateOptions(item);
  if(invalidOptions) return invalidOptions;
  if(format==="NAT") {
    if(!Array.isArray(key)||key.length!==2||!key.every(validNumber)||Number(key[0])>Number(key[1])) return "Invalid numerical acceptance interval.";
  } else if(!Array.isArray(key)||!key.length||new Set(key).size!==key.length||
     key.some(letter=>typeof letter!=="string"||!["A","B","C","D"].includes(letter))||
     (format==="MCQ"&&key.length!==1)) return "Choice key does not match the response format.";
  return "";
}

export function verifyKey(item,evidence) {
  const malformed=validateKeyShape(item);
  if(malformed) {
    const code=validateOptions(item)?"invalid-options":item.format==="NAT"?"unjustified-range":"wrong-key";
    return {status:"incorrect",code,reason:malformed};
  }
  if(!nonblank(evidence?.proof)) return {status:"unresolved",reason:"No independent option or numerical check."};
  if(evidence.questionFingerprint!==questionFingerprint(item)) {
    return {status:"unresolved",reason:"The independent check is not bound to this question revision."};
  }
  if(evidence.status==="incorrect") return {status:"incorrect",reason:evidence.proof};
  if(evidence.status!=="verified" || !["independent-solver","executable-replay"].includes(evidence.method)) {
    return {status:"unresolved",reason:"The evidence does not establish an independent check."};
  }
  if(item.format==="NAT"){
    if(!meaningfulTolerance(evidence)) return {status:"unresolved",reason:"Missing independent numerical result or tolerance rationale."};
    if(Number(evidence.value)<Number(item.key[0]) || Number(evidence.value)>Number(item.key[1])) {
      return {status:"incorrect",reason:"The key excludes the independently computed result. "+evidence.proof};
    }
    if(!item.key.every((endpoint,index)=>Number(endpoint)===Number(evidence.acceptable[index]))) {
      return {status:"incorrect",code:"unjustified-range",reason:"The declared range differs from the independently justified acceptance interval."};
    }
  }else{
    if(!Array.isArray(evidence.optionTruth)||evidence.optionTruth.length!==4||
       !evidence.optionTruth.every(value=>typeof value==="boolean")) {
      return {status:"unresolved",reason:"Every option needs a judgment."};
    }
    const derived=evidence.optionTruth.flatMap((correct,index)=>correct?["ABCD"[index]]:[]);
    if(item.format==="MCQ"&&derived.length!==1) return {status:"incorrect",
      code:derived.length>1?"multiple-correct-mcq":"wrong-key",reason:"The independent solution found "+derived.length+" correct MCQ options."};
    if(!sameSet(item.key,derived)) return {status:"incorrect",reason:"Key differs from the independently checked option set."};
  }
  return {status:"verified",reason:evidence.proof};
}

function meaningfulTolerance(evidence) {
  return validNumber(evidence.value)&&nonblank(evidence.toleranceReason)&&Array.isArray(evidence.acceptable)&&
    evidence.acceptable.length===2&&evidence.acceptable.every(validNumber)&&
    Number(evidence.acceptable[0])<=Number(evidence.acceptable[1])&&
    Number(evidence.value)>=Number(evidence.acceptable[0])&&Number(evidence.value)<=Number(evidence.acceptable[1]);
}
