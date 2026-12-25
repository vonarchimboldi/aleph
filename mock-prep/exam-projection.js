import {projectScore,scoreTarget} from './forecast-model.js';
import {forms} from './exam-reference.js';

// The source index includes technical questions only. GA is ten MCQs, 5×1 and 5×2.
// Keep a paper's mark and response-type mix together on each simulated sitting.
export function examProjection(observations,{runs=1600}={}) {
  if(!observations.length) return null;
  const samples=[];
  const years=forms.map(({year,items})=>{
    const ga=Array.from({length:10},(_,i)=>({
      number:i+1,subject:'General Aptitude',skill:'',type:'MCQ',marks:i<5?1:2
    }));
    const blueprint=ga.concat(items.map(([subject,type,marks,skill],i)=>({
      number:i+11,subject,type,marks,skill
    })));
    const result=projectScore(blueprint,observations,{seed:year,runs,onDraws:values=>samples.push(...values)});
    return {year,expected:result.expected};
  });
  const expected=years.reduce((s,y)=>s+y.expected,0)/years.length;
  samples.sort((a,b)=>a-b);
  return {years,expected,target:scoreTarget,
    interval:samples.length?[.1,.9].map(p=>samples[Math.floor(p*samples.length)]):null,
    probabilityTarget:samples.length?samples.filter(x=>x>=scoreTarget-1e-9).length/samples.length:null};
}
