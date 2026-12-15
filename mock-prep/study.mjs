import {mockFeedbackRequest} from "./feedback.mjs?v=4";
import {timedMocks} from "./model.mjs";

export const mentorView=new URLSearchParams(location.search).get("mentor")==="1" ||
  sessionStorage.getItem("aleph-session")==="reviewer";

export async function loadMockStudy() {
  const responses=await Promise.allSettled(Object.keys(timedMocks).map(async paper=>{
    const {attempts}=await mockFeedbackRequest(paper,undefined,mentorView)("study");
    return attempts.map(attempt=>({...attempt,title:timedMocks[paper].title}));
  }));
  const attempts=responses.flatMap(result=>result.status==="fulfilled"?result.value:[])
    .sort((a,b)=>b.submittedAt.localeCompare(a.submittedAt));
  const errors=responses.filter(result=>result.status==="rejected").map(result=>result.reason);
  return {attempts,errors};
}

export function studyLink(page,attempt) {
  const query=new URLSearchParams();
  if(attempt) query.set("mock",attempt);
  if(mentorView) query.set("mentor","1");
  return page+(query.size?"?"+query:"");
}

export function connectionHint(errors) {
  if(!errors.length) return "";
  if(errors.every(error=>[401,403].includes(error.status))) return mentorView
    ? "Load a current mentor access file in Mock Tests, then reopen this page in the same tab."
    : "Connect this browser to Aleph to load synced mocks and repair checks.";
  return "Some synced mock evidence could not load. Refresh to try again.";
}
