import assert from 'node:assert/strict';
import {algorithms,parseKeys,sortTrace,timeline,audit,checkRow} from '../review-round2/sorting-lab/sorting.mjs';
import {insertion,bottomUp} from '../review-round2/sorting-lab/steps.mjs';

const entries=Object.keys(algorithms);
const values=step=>step.array.map(x=>x.v);
const run=(id,keys)=>sortTrace(id,keys);
assert.equal(entries.length,11);
assert.deepEqual(parseKeys(' 4, 0 -12 +2 '),[4,0,-12,2]);
for(const text of ['2 x','9.1','1000','1 '.repeat(15)])assert.throws(()=>parseKeys(text));
let cases=0;
function verify(keys){
  const expected=keys.slice().sort((a,b)=>a-b);
  for(const id of entries){
    const frames=run(id,keys);
    const end=frames.at(-1);
    assert.deepEqual(values(frames[0]),keys);
    assert.deepEqual(values(end),expected,id);
    assert.equal(new Set(end.array.map(x=>x.origin)).size,keys.length);
    if(algorithms[id].stable)end.array.forEach((row,i)=>{
      if(i&&row.v===end.array[i-1].v)assert(row.origin>end.array[i-1].origin,id);
    });
    for(const [i,step] of frames.entries()){
      for(const index of step.active)assert(index>=0&&index<keys.length,id);
      for(const j of step.fixed)assert.equal(step.array[j].v,expected[j]);
      if(i)for(const [key,count] of Object.entries(step.counts))assert(count>=frames[i-1].counts[key]);
      assert(step.line===0||algorithms[id].lines[step.line-1]);
    }
    cases++;
  }
}
function enumerate(prefix){
  verify(prefix);
  if(prefix.length<5)for(const key of [-1,0,1]) enumerate([...prefix,key]);
}
enumerate([]);
for(const input of [[-999,999,0],Array.from({length:14},(_,j)=>14-j),[5,2,4,2,1],[7,7,7,7,7,7]])verify(input);

const original=[6,7,8,9,1,2,3,4,5];
const trace=run('insertion',original);
assert.equal(trace.at(-1).counts.tests,27);
assert.equal(trace.at(-1).counts.tests,insertion(original).total);
const sample=[2,4,1,8,5,6,7,3];
assert.equal(run('bottom',sample).at(-1).counts.tests,bottomUp(sample).loss);
assert.equal(run('bubble',[1,2,3,4]).at(-1).counts.tests,3);
assert.equal(run('selection',[1,2,3,4]).at(-1).counts.tests,6);
assert.equal(run('quick',[1,2,3,4]).at(-1).counts.writes,0);
assert.equal(run('heap',[2,1]).at(-1).counts.tests,1);
assert.equal(run('insertion',[2,2]).at(-1).counts.tests,1);
assert.equal(run('merge',[2,2]).at(-1).array[0].tag,'2a');
assert.equal(run('bottom',[2,2]).at(-1).array[0].tag,'2b');
const rows=timeline(run('bottom',[5,2,4,2,1]),'passes');
assert.deepEqual(values(rows[2]),[2,5,2,4,1]);
assert.equal(rows.at(-1).counts.tests,6);
assert.equal(run('merge',[5,2,4,2,1]).at(-1).counts.tests,8);
const first='2 5 4 2 1 | 1';
assert.deepEqual(audit(rows,first+'\n2 5 2 4 1 | 2').errors,[]);
assert.equal(audit(rows,first+'\n2 5 4 1 2 | 2').index,2);
assert(audit(rows,first+'\n2 5 2 4 1 | 3').errors.length);
assert.deepEqual(checkRow(rows[1],'2b 5a 4c 2d 1e | 1 | 0 | 2 | 2 | lo=0'),[]);
assert(checkRow(rows[1],'2d 5a 4c 2b 1e').length);
assert(checkRow(rows[1],'2 5 4 2 1 | | | | | lo=1').length);
assert.throws(()=>audit(rows,'1 2 3'));
assert.throws(()=>audit(rows,first,0));
assert(audit(rows,'1 2 2 4 5\n1 2 2 4 5',rows.length-1).errors.length);
console.log('Verified '+cases+' sorts, checkpoints, stability, comparison counts, transfer from both lessons, tags and the first discrepancy.');
const append=run('bottom',[5,2,4,2,1]).find(row=>row.aux.trim()==='Buffer  2b');
assert(append);
assert.deepEqual(checkRow(append,'5 2 4 2 1 | 1 | | | 1 | i=0 j=2 | 2b'),[]);
assert(checkRow(append,'5 2 4 2 1 | 1 | | | 1 | i=0 j=2 | 2d').length);
