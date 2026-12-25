import {questionFingerprint, validNumber} from "./key.mjs";
import {archetypes, levels} from "./reference.mjs";

export const blindInstructions = [
  "Solve from the visible question. Record the shortest complete route you find.",
  "Try a direct solution, eliminating options, substituting examples and back-substituting from choices when applicable.",
  "Record the decisive steps, the answer or why the stem cannot be resolved, and any quicker route you ruled out."
];

export function blindPacket(questions) {
  return {instructions:blindInstructions, questions:questions.map(q=>({
    number:q.number, fingerprint:questionFingerprint(q), format:q.format, marks:q.marks,
    prompt:q.prompt, ...(q.options ? {options:q.options} : {})
  }))};
}

const text = value => typeof value==="string" && Boolean(value.trim());

function answerIsUsable(question, answer) {
  return question.format==="NAT" ? validNumber(answer) :
    Array.isArray(answer) && answer.length>0 && answer.length===new Set(answer).size &&
      answer.every(letter=>["A","B","C","D"].includes(letter)) &&
      (question.format!=="MCQ" || answer.length===1);
}

export function routeMatchesKey(question, route) {
  return question.format==="NAT" ? Number(route.answer)>=Number(question.key?.[0]) &&
    Number(route.answer)<=Number(question.key?.[1]) : Array.isArray(question.key) &&
    route.answer.length===question.key.length && route.answer.every(letter=>question.key.includes(letter));
}

export function shortestBlindRoute(question, routes=[]) {
  const fingerprint=questionFingerprint(question);
  const current=routes.filter(route=>route.fingerprint===fingerprint && text(route.solver));
  if (new Set(current.map(route=>route.solver)).size!==current.length) {
    throw Error("Duplicate solver record for question "+question.number);
  }
  // The adjudicator certifies validity against the stem before the key is compared.
  const valid=current.filter(route=>route.valid===true && text(route.proof) && answerIsUsable(question,route.answer) &&
    Array.isArray(route.steps) && route.steps.length && route.steps.every(text) &&
    levels.includes(route.level) && archetypes.includes(route.archetype) && text(route.signature));
  valid.sort((a,b)=>a.steps.length-b.steps.length ||
    levels.indexOf(a.level)-levels.indexOf(b.level) || a.solver.localeCompare(b.solver));
  const route=valid[0];
  const shortest=route ? {solver:route.solver,steps:route.steps,proof:route.proof,answer:route.answer,
    level:route.level,archetype:route.archetype,signature:route.signature} : null;
  return {
    attempts:current.length, shortest,
    complete:current.length>=3 && valid.length>0 && current.every(route=>
      (route.valid===false && text(route.proof)) || valid.includes(route)),
    mismatches:valid.filter(route=>!routeMatchesKey(question,route)).map(route=>route.solver)
  };
}
