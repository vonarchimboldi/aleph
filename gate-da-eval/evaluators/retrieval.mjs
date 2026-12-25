const normalize = value => (value??"").toLowerCase().trim();
const words = value => new Set(normalize(value).match(/[a-z0-9]+/g)?.filter(word=>word.length>3)??[]);

export function retrieveReviewExamples(question, route, topic, records, topicMatches=[]) {
  const query=words([topic,route?.signature].filter(Boolean).join(" "));
  const mapped=new Set(topicMatches);
  return records.map(row=>{
    const terms=words([row.concept,row.signature,row.centralInsight].filter(Boolean).join(" "));
    const overlap=[...query].filter(term=>terms.has(term)).length;
    const score=overlap+7*Number(mapped.has(row.id))+5*Number(row.subject===question.subject)+
      5*Number(Boolean(topic) && normalize(row.concept)===normalize(topic))+
      3*Number(Boolean(route) && row.archetype===route.archetype);
    return {score,row};
  }).filter(entry=>entry.score>0).sort((a,b)=>b.score-a.score || a.row.id.localeCompare(b.row.id))
    .slice(0,5).map(({row})=>({
      id:row.id,subject:row.subject,concept:row.concept,archetype:row.archetype,
      ...(row.prompt ? {prompt:row.prompt,options:row.options} : {source:row.provenance?.paper,localSource:row.provenance?.localPaper,page:row.provenance?.page}),
      ...(row.reasoningSteps ? {reasoningSteps:row.reasoningSteps,centralInsight:row.centralInsight} : {})
    }));
}
