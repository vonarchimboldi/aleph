import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {session} from '../review-round2/ml-checks/matrix-lab/clustering-prompts.mjs';
import {days,assign,project,run,describeFit,squared,trace} from '../review-round2/ml-checks/matrix-lab/clustering-model.mjs';

const near=(x,y)=>assert(Math.abs(x-y)<1e-8,x+' differs from '+y);
const pc=project(45);
near(pc.loss,8);
near(pc.fraction,116/124);
near(project(135).loss,116);
for(let angle=-45;angle<=135;angle++){
  const fit=project(angle);
  assert(fit.loss>=pc.loss-1e-8);
  near(fit.loss+124*fit.fraction,124);
}
pc.feet.forEach(([x,y],i)=>{
  near(x,(days[i][0]+days[i][1])/2);
  near(y,x);
});

const standard=run(1,2);
assert.deepEqual(standard.map(s=>s.action),['assign','move','assign','move','stable']);
assert.deepEqual(standard.map(s=>s.loss),[168,49,28.75,16,16]);
assert.deepEqual(standard[1].centres,[[2,3],[8,7.5]]);
assert.deepEqual(standard.map(s=>s.labels[2]),[1,1,0,0,0]);
assert.deepEqual(assign(days[2],standard[1].centres).costs,[9,29.25]);
const last=standard.at(-1);
assert.deepEqual(last.centres,[[3,3],[9,9]]);
assert.deepEqual(last.labels,[0,0,0,1,1,1]);
for(const profile of describeFit(days,last)) {
  assert.equal(profile.members.length,3);
  assert.equal(profile.sum,8);
  near(profile.rms,Math.sqrt(8/3));
}
for(const [a,b] of [[1,2],[0,5],[3,4]]) {
  const steps=run(a,b);
  assert.equal(steps.at(-1).loss,16);
  for(const [i,s] of steps.entries()) {
    const prev=steps[i-1];
    if(prev)assert(s.loss<=prev.loss);
    if(s.action==='move')assert.deepEqual(s.labels,prev.labels);
    else s.labels.forEach((label,j)=>assert.equal(s.costs[j],Math.min(...s.centres.map(c=>squared(days[j],c)))));
  }
}
for(let x=1;x<=11;x++)for(let y=1;y<=11;y++){
  const {label,costs}=assign([x,y],last.centres);
  assert.equal(costs[0]-costs[1],12*(x+y-12));
  assert.equal(label,x+y<=12?0:1);
}
const rows=[0,2,5,7,12].map(x=>[x,0]);
for(const [a,b,loss] of [[5,12,29],[0,7,28]]) {
  const steps=trace(rows,[[a,0],[b,0]]);
  assert.equal(steps.at(-1).action,'stable');
  assert.equal(steps.at(-1).loss,loss);
}
const page=await readFile(new URL('../review-round2/ml-checks/clustering.html',import.meta.url),'utf8');
for(const stage of session.guided) {
  assert(page.includes('id="'+stage.id+'"'));
  assert(page.includes('id="'+stage.result+'" hidden'));
}
for(const item of [...session.diagnostic,...session.assessment,...session.guided.flatMap(s=>[s.item,s.followUp])]){
  assert(item.explanation&&item.choices[item.answer]);
  assert.equal(new Set(item.choices).size,item.choices.length);
}
for(const file of ['index.html','reports/index.html','review-round2/ml-checks/index.html','review-round2/ml-checks/matrix-low-rank.html']){
  const nav=await readFile(new URL('../'+file,import.meta.url),'utf8');
  assert(nav.includes('clustering.html'));
}
console.log('Verified PCA angles, Lloyd steps, cluster summaries, all 121 new days, seed effects, tutor questions and links.');
