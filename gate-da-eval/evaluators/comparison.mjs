import assert from 'node:assert/strict';
import {levels,years} from './reference.mjs';

const metrics={
  reasoning:item=>item.level==='D3'||item.level==='D4',
  long:item=>item.work==='long',
  short:item=>item.work==='short',
  structural:item=>item.structural
};

function compare(mock,past,marks) {
  const band=rows=>marks?rows.filter(q=>q.marks===marks):rows;
  const left=band(mock),right=band(past);
  assert.equal(left.length,[55,25,30][marks],'Incomplete technical section');
  assert(right.length>=(marks?20:45),'Too few readable past questions');
  const gaps={};
  for(const [metric,test] of Object.entries(metrics)) {
    const rated=left.filter(test).length,reference=right.filter(test).length;
    gaps[metric]={rated,reference,delta:rated/left.length-reference/right.length};
  }
  return {marks,mock:left.length,past:right.length,gaps};
}

// Compare each reviewer against their own ratings of the historical controls.
// "short" and "structural" highlight pacing and route mix for follow-up.
export function compareWorkload(questions,references,comparison) {
  const reviewers=comparison?.reviewers;
  assert(Array.isArray(reviewers)&&reviewers.length===2,'Supply two independent blind comparisons');
  const names=reviewers.map(r=>typeof r.name==='string' && r.name.trim().toLowerCase().replace(/\s+/g,' '));
  assert(names.every(Boolean)&&new Set(names).size===2,'Require distinct comparison reviewers');
  const current=new Map(questions.slice(10).map(q=>['M-'+q.number,q]));
  const official=new Map(references.map(q=>[q.id,q]));
  const findings=[],observations=[];
  let sample;
  const profiles=reviewers.map(({items},index)=>{
    const seen=new Set(),mock=[],past=[];
    assert(Array.isArray(items),'Missing item ratings');
    for(const row of items) {
      assert(!seen.has(row.id),'Duplicate rating '+row.id);
      seen.add(row.id);
      const question=current.get(row.id)??official.get(row.id);
      assert(question && levels.includes(row.level) && ['short','standard','long'].includes(row.work) &&
        typeof row.structural==='boolean' && typeof row.reason==='string' && row.reason.trim(),'Invalid comparison row '+row.id);
      (current.has(row.id)?mock:past).push({...row,marks:question.marks,year:question.year});
    }
    if(sample)assert.deepEqual(seen,sample,'Reviewers must rate the same items');
    sample=seen;
    for(const year of years) {
      const rows=past.filter(q=>q.year===year);
      assert(rows.length>=15 && rows.some(q=>q.marks===1) && rows.some(q=>q.marks===2),
        'Use both mark bands and at least 15 questions from '+year);
    }
    return [0,1,2].map(marks=>{
      const band=compare(mock,past,marks);
      for(const [metric,{delta}] of Object.entries(band.gaps)) {
        if(Math.abs(delta)<=0.10+Number.EPSILON)continue;
        const detail='Reviewer '+(index+1)+', '+(marks?marks+'-mark':'all DA')+', '+metric+
          ' share differs by '+(100*delta).toFixed(1)+' percentage points from GATE DA.';
        if(metric==='reasoning'||metric==='long')findings.push({severity:'revise',axis:'past-paper comparison',detail});
        else observations.push(detail);
      }
      return band;
    });
  });
  return {profiles,findings,observations};
}
