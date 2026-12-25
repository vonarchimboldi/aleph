import {paper as one} from "../../mock-prep/mock-01/paper.mjs";
import {tags as oneTags} from "../../mock-prep/mock-01/tags.mjs";
import {paper as two} from "../../mock-prep/mock-02/paper.mjs";
import {tags as twoTags} from "../../mock-prep/mock-02/tags.mjs";

export function earlierMockQuestions(candidateId) {
  return [
    ["gate-da-mock-01",one,oneTags],["gate-da-mock-02",two,twoTags]
  ].filter(([id])=>typeof candidateId==="string" && candidateId.startsWith("gate-da-mock-") && id<candidateId)
    .flatMap(([id,paper,tags])=>paper.map((q,i)=>({
      id:id+"-Q"+q.number,subject:tags[i].subject,concept:tags[i].skill,
      prompt:q.prompt,options:q.options
    })));
}

export function mockTwoPilotQuestions() {
  return two.filter(q=>[52,62,64].includes(q.number)).map(({type,...question})=>({...question,format:type}));
}
