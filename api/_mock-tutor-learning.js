const teachingFeedback=['fits','partly','disagree'];
export const practiceResults=['independent','with-help','retry'];
const stopWords=new Set(['and','the','with','from','when','where','for','over','under','into','given','using','read','conditional']);
const words=value=>new Set(String(value).toLowerCase().split(/[^a-z0-9]+/g).filter(w=>w.length>2&&!stopWords.has(w)));

export function activeDiagnosis(item) {
  const d=item.diagnosis;
  if(!d) return null;
  if(item.reaction?.result!=='disagree') return d;
  return {...d,cause:'unclear',category:'unclear',evidence:'The learner disputed the proposed cause.',
    firstIssue:'The first incorrect step is unresolved.',
    explanation:'The learner’s correction needs to be reconciled with the original evidence.',
    repair:'Recheck the original approach before assigning a targeted repair.',
    successCheck:'Confirm what the first unsupported step was.',attemptRule:''};
}
export const validReaction=value=>teachingFeedback.includes(value);

export function learningSummary(items) {
  const summary={confirmed:0,refined:0,challenged:0,practiceChecked:0,independentPractice:0,retests:0,independentRetests:0};
  for(const item of Object.values(items)) {
    if(item.reaction?.result==='fits') summary.confirmed++;
    if(item.reaction?.result==='partly') summary.refined++;
    if(item.reaction?.result==='disagree') summary.challenged++;
    for(const check of Object.values(item.practiceChecks??{})) {
      summary.practiceChecked++;
      if(check.result==='independent') summary.independentPractice++;
    }
    if(item.retest) summary.retests++;
    if(item.retest?.correct&&item.retest.independent) summary.independentRetests++;
  }
  return summary;
}

export function historyForQuestion(history,tag) {
  const target=words(tag.skill);
  return history.flatMap(({paperId,items,submittedAt})=>Object.values(items).flatMap(item=>{
    const d=item.diagnosis;
    if(!d||d.subject!==tag.subject) return [];
    const candidate=words(d.topic);
    const overlap=[...target].filter(word=>candidate.has(word)).length;
    const same=d.topic.toLowerCase()===tag.skill.toLowerCase();
    const similarity=same?1:overlap/Math.max(1,new Set([...target,...candidate]).size);
    if(similarity<.25) return [];
    return [{similarity,submittedAt,paperId,topic:d.topic,question:d.number,
      earlierDiagnosis:activeDiagnosis(item).category,learnerFeedback:item.reaction?.result??'unconfirmed',
      correction:item.reaction?.note??item.reconsidered?.at(-1)?.reaction?.note??'',usefulCheck:item.reaction?.result==='fits'?item.followUp??'':'',
      successfulRepair:item.retest?.correct&&item.retest.independent ? d.repair : '',
      originalRetest:item.retest?{correct:item.retest.correct,independent:item.retest.independent}:null,
      practice:learningSummary({item})}];
  })).sort((a,b)=>b.similarity-a.similarity||b.submittedAt.localeCompare(a.submittedAt)).slice(0,4);
}

export function observedCauses(items) {
  const totals=new Map();
  for(const item of Object.values(items)) {
    const d=activeDiagnosis(item);
    if(!d) continue;
    const category=d.category;
    const entry=totals.get(category)??{category,questions:0,lost:0};
    entry.questions++;
    entry.lost+=d.possible-d.earned;
    totals.set(category,entry);
  }
  return [...totals.values()].sort((a,b)=>b.lost-a.lost||a.category.localeCompare(b.category));
}
