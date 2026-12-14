import {timedMocks} from "./model.mjs";
import {validNumeric} from "./mock-01/scoring.mjs";

export const attemptKey = paper => "aleph.mock-sitting."+paper;
const pending=new Map();

export function legacyToken(paper,storage=localStorage) {
  try {return storage.getItem(attemptKey(paper)+".mentor-link");}
  catch {return null;}
}

export async function mockRequest(action,data={},keepalive=false) {
  const response=await fetch("/api/mock-receipts",{
    method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},
    signal:AbortSignal.timeout(15000),keepalive,body:JSON.stringify({action,...data})
  });
  const result=await response.json().catch(()=>null);
  if(!response.ok) throw Object.assign(Error(result?.error||"Aleph could not sync this attempt. Retry when online."),{status:response.status});
  return result;
}

function cleanAnswers(answers) {
  return Object.fromEntries(Object.entries(answers).filter(([,value])=>validNumeric(value) ||
    Array.isArray(value) && value.length>0 && value.every(letter=>["A","B","C","D"].includes(letter))));
}

export function syncAttempt(paper,attempt,storage=localStorage) {
  const id=paper+":"+attempt.id;
  if(pending.has(id)) return pending.get(id);
  const data={paperId:paper,token:legacyToken(paper,storage),attemptId:attempt.id,
    started:attempt.started,finished:attempt.finished,answers:cleanAnswers(attempt.answers),
    times:attempt.times,flags:attempt.flags};
  const promise=mockRequest("submit",data,true).finally(()=>pending.delete(id));
  pending.set(id,promise);
  return promise;
}

export async function syncSavedMocks(storage=localStorage) {
  const papers=Object.keys(timedMocks);
  return Promise.all(papers.map(async paper=>{
    try {
      const key=attemptKey(paper), raw=storage.getItem(key);
      const attempt=raw?JSON.parse(raw):null;
      if(!attempt?.finished||attempt.answersSynced) return {paper,status:"nothing-pending"};
      const {receivedAt}=await syncAttempt(paper,attempt,storage);
      // The timed page may also complete sync, or the learner may have started a fresh blank attempt.
      if(storage.getItem(key)===raw) {
        storage.setItem(key,JSON.stringify({...attempt,sharedReceipt:receivedAt,answersSynced:true}));
        if(typeof window!=="undefined") window.dispatchEvent(new Event("aleph-mock-captured"));
      }
      return {paper,status:"synced"};
    } catch(error) {
      return {paper,status:error.status===401?"needs-connection":"retry"};
    }
  }));
}
