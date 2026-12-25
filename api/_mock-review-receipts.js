// Legacy open paper. Retrospective audit only. Forms 06+ carry a release-bound review.
export const releaseAuditsById={
  'gate-da-mock-05':{
    revisionId:'5bdf69d2da0370d54f3036aaf74ecf98ca1d09d1bcff1f3697417da3417907d7',
    verdict:'revise',checked:16,pending:49,firstPassMinutes:null
  }
};

// Preserve submitted responses and estimates. A defective choice set supplies no evidence
// of a learner's topic knowledge. This exclusion is specific to the first revision.
export const omittedQuestions=(id,revisionId)=>
  id==='gate-da-mock-05'&&revisionId==='0ba7f73e18038e51408e639b2e108cd18d5a8fe85d932b7ad2fed41666b45ce4'?[60]:[];

export function auditForForm(id,revisionId){
  const audit=releaseAuditsById[id];
  const omit=omittedQuestions(id,revisionId);
  if(omit.length)return {verdict:'revise',omitted:omit,firstPassMinutes:null};
  return audit&&audit.revisionId===revisionId?audit:null;
}
