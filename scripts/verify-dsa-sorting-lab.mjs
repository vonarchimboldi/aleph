import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {lessons,tests,activations,aliases,insertion,merge,wordsOfCost,buildOrder,bottomUp} from '../review-round2/sorting-lab/steps.mjs';

const original=[17,'BCD',27,10,128];
for(const [i,topic] of lessons.entries()){
  const result=topic.make();
  const {paper}=await import('../mock-prep/mock-0'+topic.mock+'/paper.mjs');
  const {key}=await import('../mock-prep/mock-0'+topic.mock+'/key.mjs');
  const q=paper[topic.number-1];
  assert(q.prompt.length);
  const answers=key[topic.number-1].answer;
  assert.equal(q.type==='MSQ'?answers.join(''):answers[0],original[i]);
  assert.equal(topic.checkpoint.key,String(original[i]));
  assert(result.rows.filter(r=>r.ask).length>=3);
  for(const row of result.rows.slice(1)){
    assert(result.code[row.line-1]?.trim());
    assert(row.why&&row.groups.length&&row.cards.length);
    if(row.ask?.options)assert(row.ask.options[Number(row.ask.key)]);
  }
}
assert.deepEqual(tests[1].map(q=>q.key),['13','3','7','1']);
assert.deepEqual(tests[2].map(q=>q.key),['4','15','5','3','17','64']);
const calls=activations(6);
assert.equal(calls.total,17);
assert.equal(calls.peak,6);
assert.equal(calls.rows.at(-1).groups[0][1].length,0);
assert.equal(calls.rows.filter(r=>r.line===3).length,9);
assert.equal(calls.rows.filter(r=>r.line===6).length,8);
assert.deepEqual(aliases(3).values,[[],[3,2,1],[3,2],[3]]);
assert.deepEqual(aliases(3,true).values,[[3,2,1],[3,2,1],[3,2],[3]]);
assert.equal(aliases(3).live,true);
assert.equal(aliases(3,true).live,false);
const example=insertion([6,7,8,9,1,2,3,4,5]);
assert.deepEqual(example.passes,[1,1,1,4,5,5,5,5]);
assert.equal(example.shifts,20);
assert.equal(example.total,27);
assert.equal(insertion([4,2,3,1,5]).total,7);
assert.equal(insertion([3,1,5,2]).total,5);
assert.equal(insertion([2,2,2]).total,2);
const merged=merge([1,4,5],[2,3,6,7]);
assert.equal(merged.total,5);
assert.equal(merged.origins,'LRRLLRR');
assert.equal(merge([3,6,7],[1,2,4,5]).total,5);
assert.equal(wordsOfCost(2,4,4).length,4);
assert.deepEqual([3,4,5,6].map(cost=>wordsOfCost(3,4,cost).length),[1,4,10,20]);
assert.equal(bottomUp([3,4,2,1,8,7,5,6]).loss,12);

// Independent top-down oracle. Enumerate every possible starting order and
// compare it with the learner's bottom-up construction of low-cost inputs.
function cost(a){
  if(a.length===1)return 0;
  const n=a.length/2,L=a.slice(0,n),R=a.slice(n);
  const lastCompared=Math.min(Math.max(...L),Math.max(...R));
  return cost(L)+cost(R)+a.filter(x=>x<=lastCompared).length;
}
const found=new Set(),made=new Set(),histogram=new Map();
function enumerate(a,from){
  if(from===a.length){
    const n=cost(a);
    histogram.set(n,(histogram.get(n)??0)+1);
    if(n===12)found.add(a.join(''));
    return;
  }
  for(let i=from;i<a.length;i++){
    [a[i],a[from]]=[a[from],a[i]];
    enumerate(a,from+1);
    [a[i],a[from]]=[a[from],a[i]];
  }
}
enumerate([1,2,3,4,5,6,7,8],0);
assert.equal([...histogram.values()].reduce((a,b)=>a+b),40320);
assert.equal(Math.min(...histogram.keys()),12);
assert.equal(Math.max(...histogram.keys()),17);
assert.equal(found.size,128);
assert.equal([...found].filter(w=>[...w.slice(0,4)].every(x=>Number(x)>4)).length,64);
for(let mask=0;mask<128;mask++){
  const a=buildOrder(Array.from({length:7},(_,i)=>Boolean(mask&(1<<i))));
  const fit=bottomUp(a);
  assert.equal(fit.history.length,7);
  assert.equal(fit.loss,12);
  assert.deepEqual(fit.sorted,[1,2,3,4,5,6,7,8]);
  made.add(a.join(''));
}
assert.deepEqual(made,found);
console.log('Five mock items, control flow, independent checks and all 40,320 orders verified.');
