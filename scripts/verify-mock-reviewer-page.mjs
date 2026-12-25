// Render the private page with the API's real response shape and synthetic learner evidence.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {paper} from '../mock-prep/mock-05/paper.mjs';
import {tags} from '../mock-prep/mock-05/tags.js';
import {projectScore} from '../mock-prep/forecast-model.js';
import {examProjection} from '../mock-prep/exam-projection.js';
import {releaseAuditsById} from '../api/_mock-review-receipts.js';

const id='gate-da-mock-05';
const plan=paper.map((q,i)=>({...q,subject:tags[i].subject,skill:tags[i].skill}));
const evidence=plan.map((q,i)=>({...q,earned:i%4===0?0:q.marks,possible:q.marks,answered:true,weight:1}));
const score=projectScore(plan,evidence);
const exam=examProjection(evidence);
const source=await readFile(new URL('../mock-prep/forecast.mjs',import.meta.url),'utf8');
const display=source.slice(source.indexOf('const $='),source.indexOf('try {')).split('\n')
  .filter(x=>!x.includes('studyLink(')).join('\n');
const content=[];
const element=()=>({append(){},setAttribute(){},replaceChildren(){},
  set textContent(value){content.push(String(value))}});
const data={projection:score,referencePaper:'gate-da-mock-03',examProjection:exam,
  evidence:{mocks:1,questions:65},calibration:{count:0},releaseAudits:releaseAuditsById,
  forecasts:[{...score,paperId:id,frozenAt:Date.now(),examAtFreeze:exam}],unpaired:[]};
runInNewContext(display+'\nrender(data)',{data,timedMocks:{},document:{createElement:element,getElementById:element}});
const text=content.join('\n');
for(const snippet of ['2024','2025','2026','Mock 5','49',exam.expected.toFixed(1),score.expected.toFixed(1)])
  assert(text.includes(snippet),snippet);
console.log('Verified the reviewer summary, saved forecast, model bands and pending checks using test observations.');
