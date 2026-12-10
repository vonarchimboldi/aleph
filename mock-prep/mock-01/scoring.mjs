export const paperId="gate-da-mock-01";
export const durationMs=180*60*1000;

export function validNumeric(input) {
  return typeof input==="string" && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(input.trim()) &&
    Number.isFinite(Number(input));
}

export function gradeQuestion(question,key,response) {
  if (response===undefined || response==="" || (Array.isArray(response) && !response.length)) {
    return {earned:"0",thirds:0,correct:false,skipped:true};
  }
  let correct=false;
  if (question.type==="NAT") {
    const number=Number(response);
    correct=validNumeric(response) && number>=key[0] && number<=key[1];
  } else {
    const selection=Array.isArray(response)?response:[response];
    correct=selection.length===key.length && new Set(selection).size===key.length &&
      selection.every(letter=>key.includes(letter));
  }
  if (correct) return {earned:String(question.marks),thirds:question.marks*3,correct,skipped:false};
  if (question.type==="MCQ") {
    return {earned:"-"+question.marks+"/3",thirds:-question.marks,correct,skipped:false};
  }
  return {earned:"0",thirds:0,correct,skipped:false};
}
