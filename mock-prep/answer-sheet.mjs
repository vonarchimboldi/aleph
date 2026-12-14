import {validNumeric} from "./mock-01/scoring.mjs";

function normalize(question,value) {
  if(question.type==="NAT") return validNumeric(value)?value.trim():null;
  const letters=value.toUpperCase().replace(/[\s,;\[\]()]/g,"");
  if(!/^[A-D]+$/.test(letters)||new Set(letters).size!==letters.length||
      (question.type==="MCQ"&&letters.length!==1)) return null;
  return [...letters].sort().join("");
}

export function sheetAnswers(observations,questions) {
  const proposed=new Map(), conflicts=new Set();
  for(const entry of observations) {
    if(!entry.number||entry.readability!=="clear"||!entry.answer) continue;
    const question=questions[entry.number-1];
    if(!question) continue;
    const answer=normalize(question,entry.answer);
    if(!answer) continue;
    if(proposed.has(entry.number) && proposed.get(entry.number)!==answer) conflicts.add(entry.number);
    proposed.set(entry.number,answer);
  }
  for(const number of conflicts) proposed.delete(number);
  return {answers:[...proposed].sort(([a],[b])=>a-b).map(([number,answer])=>`${number} ${answer}`).join("\n"),
    count:proposed.size,conflicts:[...conflicts].sort((a,b)=>a-b)};
}

export function parseSheet(text,questions) {
  const answers={};
  const lines=text.trim().split(/\r?\n/).filter(line=>line.trim());
  for(const line of lines) {
    const match=line.trim().match(/^(?:Q\s*)?(\d+)\s*(?:[).:=]\s*|\s+)(.+)$/i);
    if(!match||!questions[Number(match[1])-1]) throw Error(`Use one answer per line, such as “1 B”. Check “${line.slice(0,60)}”.`);
    const number=Number(match[1]);
    if(Object.hasOwn(answers,number)) throw Error(`List Q${number} only once.`);
    const entry=match[2].trim();
    if(/^(?:[-–—]|blank|skip|skipped)$/i.test(entry)) {answers[number]="";continue;}
    const answer=normalize(questions[number-1],entry);
    if(!answer) throw Error(`Check the response format for Q${number}.`);
    answers[number]=answer;
  }
  if(!Object.values(answers).some(Boolean)) throw Error("Enter or confirm at least one original answer before scoring.");
  return answers;
}
