import {weightedScore} from "./rubric.mjs";

const text = value => typeof value==="string" && Boolean(value.trim());
const maxRating = (rating, cap) => Number.isInteger(rating) && rating>=0 && rating<=4 ? Math.min(rating,cap) : null;
const provedRating = (judgment,cap=4) => text(judgment?.evidence) ? maxRating(judgment.rating,cap) : null;

export function scoreItem(question, route, verification, record={}, {topicIndex={}, official=[], earlier=[]}={}) {
  const choice=question.format!=="NAT";
  const weights={concept:20,authenticity:15,calibration:15,wording:choice?10:15,
    ...(choice?{distractors:5}:{}),originality:10};
  // Topics use an explicit shared lookup label. Unmapped topics stay unknown.
  const topic=text(record.topic)?record.topic.trim().toLowerCase():null;
  const count=topic!==null && Object.hasOwn(topicIndex,topic)?topicIndex[topic].length:null;
  const marksFit=route ? {
    D1:{1:4,2:3},D2:{1:4,2:4},D3:{1:3,2:4},D4:{1:1,2:4}
  }[route.level][question.marks] : null;
  const item={
    topicFrequency:count,
    topicFrequencyState:count===null?"unmapped":count===0?"no-match":"observed",
    ratings:Object.fromEntries(Object.keys(weights).map(name=>[name,null]))
  };
  if (!route) return {...item,...weightedScore(item.ratings,weights)};
  const judgment=record.judgment??{};
  const officialIds=new Set(official.map(row=>row.id));
  const equivalentIds=new Set(earlier.map(row=>row.id));
  const examples=(groups,allowed)=>(Array.isArray(groups)?groups:[])
    .filter(match=>allowed.has(match?.id) && text(match.reason));
  const comparedIds=new Set([...officialIds,...equivalentIds]);
  const closest=examples(judgment.originality?.examples,comparedIds);
  const invalidIds=(matches,allowed)=>(Array.isArray(matches)?matches:[])
    .filter(match=>!allowed.has(match?.id)).map(match=>match?.id??null);
  item.invalidCitations={
    authenticity:invalidIds(judgment.authenticity?.examples,officialIds),
    originality:invalidIds(judgment.originality?.examples,comparedIds)
  };
  const peers=examples(judgment.authenticity?.examples,officialIds);
  const direct=new Set(peers.filter(match=>match.sameStep===true && match.sameTopic===true).map(match=>match.id));
  const any=peers.some(match=>match.sameStep===true);
  const answers=verification?.optionTruth;
  const distractorEvidence=judgment.optionErrors??{};
  const wrongChoices=Array.isArray(answers) ? [..."ABCD"].filter((_,i)=>answers[i]===false) : [];
  const explained=wrongChoices.length>0 && wrongChoices.every(letter=>text(distractorEvidence[letter]?.reason));
  const named=wrongChoices.map(letter=>distractorEvidence[letter]).filter(error=>
    text(error?.label) && text(error?.reason));
  const distinct=new Set(named.map(error=>error.label.trim().toLowerCase()));
  const checkedAnswer=choice?Array.isArray(answers):Boolean(verification);
  const wrongValue=judgment.wrongValue;
  const diagnosticNat=!choice && Number.isFinite(wrongValue?.value) && text(wrongValue?.reason) &&
    (wrongValue.value<Number(question.key[0]) || wrongValue.value>Number(question.key[1]));
  const diagnosed=text(judgment.concept?.misconception) &&
    (choice?named.some(error=>error.type==="misconception"):diagnosticNat);
  const diagnosticCap=diagnosed ? (choice && distinct.size<2 ? 3 : 4) : 2;
  const rarityCap=count!==null && count<=1 ? 2 : 4;
  item.ratings.concept=count!==null && checkedAnswer && (!choice || explained)
    ? provedRating(judgment.concept,Math.min(diagnosticCap,rarityCap)) : null;
  // A 4 also requires documented human feasibility within the item's time allowance.
  item.ratings.authenticity=item.invalidCitations.authenticity.length?null:provedRating(judgment.authenticity,
    direct.size>=2 && text(judgment.authenticity?.timedEvidence) ? 4 : any ? 3 : 2);
  item.ratings.calibration=marksFit;
  item.ratings.wording=provedRating(judgment.wording);
  if (choice) item.ratings.distractors=explained?provedRating(judgment.distractors):null;
  item.ratings.originality=closest.length && !item.invalidCitations.originality.length ? provedRating(judgment.originality) : null;
  return {...item,...weightedScore(item.ratings,weights)};
}
