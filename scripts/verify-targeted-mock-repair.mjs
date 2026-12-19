import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {generateKeyPairSync,randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {repairSets,repairPaper} from '../mock-prep/targeted-repair-bank.js';
import {gradeQuestion} from '../mock-prep/mock-01/scoring.mjs';
import {mockFeedbackAction} from '../api/_mock-feedback.js';
import {mockReceiptAction} from '../api/_mock-receipts.js';
import {mintStudyAdminToken} from './study-admin.mjs';
import {paper} from '../mock-prep/mock-03/paper.mjs';
import {key} from '../mock-prep/mock-03/key.mjs';

assert.equal(repairSets.length,6);
assert.deepEqual(repairSets.flatMap(s=>s.anchors).sort((a,b)=>a-b),[35,37,39,44,45,46,48,50,52,54,55,56,57,65]);
const questions=repairSets.flatMap(set=>set.questions);
assert.equal(new Set(questions.map(q=>q.id)).size,30);
const choices='ABCD';
function answer(id,value) {
  const row=questions.find(q=>q.id===id);
  assert.deepEqual(row.answer,typeof value==='number'?[value,value]:[...value],id);
}
for(const set of repairSets) {
  assert.equal(set.questions.length,5);
  assert.deepEqual(new Set(set.questions.map(q=>q.type)),new Set(['MCQ','MSQ','NAT']));
  for(const q of set.questions) {
    assert(q.prompt&&q.hint&&q.why);
    if(q.options) assert.equal(new Set(q.options).size,4);
    assert.equal(gradeQuestion(q,q.answer,q.type==='NAT'?String(q.answer[0]):q.answer).correct,true);
  }
}
const squared=x=>x.reduce((sum,v)=>sum+v*v,0);
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
const residual=(a,v)=>a.map((x,i)=>x-v[i]*dot(a,v)/squared(v));
answer('projection-residual',squared(residual([3,1,4],[1,1,0])));
const P=[1,0,0],Q=[1,1,0], QP=Q.map((x,i)=>x*P[i]);
assert.deepEqual(QP,P); assert.notDeepEqual(QP,Q);
assert(Q.every((x,i)=>[0,1].includes(x-P[i])));
assert(Q.some((x,i)=>x+P[i]>1));
answer('nested-projections','AC');
assert.deepEqual([1,-2,4,3].map((x,i)=>i?x:-x),[-1,-2,4,3]);
answer('reflection-spectrum','D');
assert(Math.abs(squared(residual([2,-1,1],[1,1,1]))-14/3)<1e-12);
answer('restricted-dot-maximum','B');
answer('inverse-rank-one',squared([1,2,2]));

assert.equal(6/(6+14),.3); answer('reject-right-pool','C');
const rate=(.2+.8)/2,joint=(.2**2+.8**2)/2;
assert.equal(rate,.5); assert(Math.abs(joint-rate**2-.09)<1e-12); answer('mixture-zero-conditional-cov','ACD');
answer('thinning-reverse-condition',2+6*(1-.25));
const bits=[0,1];
const observed=bits.flatMap(x=>bits.map(y=>[x,y])).filter(([x,y])=>x===0&&x+y>0);
assert.deepEqual(observed,[[0,1]]); answer('condition-common-effect','D');
const triples=bits.flatMap(r=>bits.flatMap(s=>bits.map(t=>[r,s,t]))).filter(([r,s])=>r||s);
assert.equal(triples.filter(([,s,t])=>s||t).length/triples.length,5/6); answer('shared-bit-covariance','B');

const cutoff=2/(2+6);
assert.equal(2*(1-cutoff),6*cutoff); answer('posterior-cost-cutoff','B');
const costs=[.1,.4,.8].map((p,i)=>[10,20,30][i]*Math.min(2*p,1-p));
answer('groups-total-expected-cost',Math.round(costs.reduce((sum,x)=>sum+x,0)));
const before={recall:1,fpr:0,precision:1},after={recall:1,fpr:1,precision:.5};
assert(after.recall>=before.recall&&after.fpr>=before.fpr&&after.precision<before.precision);
answer('lower-a-threshold','ABD');
const newOdds=(.8/(1-.8))*(.2/.8);
assert(Math.abs(newOdds/(1+newOdds)-.5)<1e-12); answer('new-population-odds','C');
const budget=[[9,2],[14,4],[18,9]].map(([tp,fp],i)=>({label:choices[i],tp,fp}));
answer('false-positive-budget',budget.filter(x=>x.fp/80<=.05).sort((a,b)=>b.tp-a.tp)[0].label);

const graph={s:[['a',1],['b',1],['t',4]],a:[['b',1],['t',2]],b:[['t',2]]};
const costsTo=node=>node==='t'?[0]:graph[node].flatMap(([child,cost])=>costsTo(child).map(x=>x+cost));
const paths=costsTo('s');answer('tied-shortest-count',paths.filter(cost=>cost===Math.min(...paths)).length);
answer('cheaper-path-replaces-ties','A');
const admissible=([s,a])=>s<=7&&a<=4,consistent=([s,a])=>s<=3+a&&a<=4&&s<=9;
assert.deepEqual([consistent([7,4]),admissible([7,1]),consistent([7,1]),admissible([8,4])],[true,true,false,false]);
answer('heuristic-edge-check','AB');
const comparisons=[0,0];
for(let n=2;n<=8;n++) comparisons.push(n-1+Math.min(...Array.from({length:n},(_,i)=>comparisons[i]+comparisons[n-1-i])));
answer('best-quicksort-eight',comparisons[8]);
assert.equal(7+comparisons[7],17);answer('force-first-pivot','C');

const db=new DatabaseSync(':memory:');
db.exec(`CREATE TABLE R(id PRIMARY KEY); INSERT INTO R VALUES (1),(2),(3);
  CREATE TABLE S(rid,ok); INSERT INTO S VALUES (1,1),(1,1),(1,0),(2,1),(3,0);`);
answer('bag-count-after-join',db.prepare('SELECT COUNT(*) n FROM R JOIN S ON R.id=S.rid WHERE ok=1').get().n);
db.exec(`DELETE FROM R WHERE id=3; DROP TABLE S; CREATE TABLE S(rid,v);
  INSERT INTO S VALUES (1,NULL),(1,9),(1,9);`);
const counted=db.prepare('SELECT R.id,COUNT(*) n,COUNT(S.v) vals,COUNT(DISTINCT S.v) distincts FROM R LEFT JOIN S ON id=rid GROUP BY id ORDER BY id').all();
assert.deepEqual(counted.map(Object.values),[[1,3,2,1],[2,1,0,0]]); answer('left-join-count-null','A');
db.exec(`DROP TABLE S; CREATE TABLE S(rid NOT NULL,type);
  INSERT INTO S VALUES (1,'x'),(1,'x'),(1,'y');
  CREATE TABLE Candidate(id PRIMARY KEY); INSERT INTO Candidate VALUES ('A'),('B'),('C');
  CREATE TABLE Required(code PRIMARY KEY);
  CREATE TABLE Visit(id,code); INSERT INTO Visit VALUES ('A','x'),('A','x'),('A','z'),('B','x'),('B','y'),('B','y'),('C','y');`);
const exists=db.prepare("SELECT R.id FROM R WHERE EXISTS (SELECT 1 FROM S WHERE rid=id AND type='x')");
const join=db.prepare("SELECT R.id FROM R JOIN S ON id=rid WHERE type='x'");
const dedup=db.prepare("SELECT DISTINCT R.id FROM R JOIN S ON id=rid WHERE type='x'");
assert.equal(join.all().length,2);assert.deepEqual(exists.all(),dedup.all());answer('constraint-for-one-match','ACD');
const qualified=db.prepare('SELECT id FROM Candidate C WHERE NOT EXISTS (SELECT 1 FROM Required R WHERE NOT EXISTS (SELECT 1 FROM Visit V WHERE V.id=C.id AND V.code=R.code)) ORDER BY id');
const countCoverage=db.prepare('SELECT id FROM Candidate C WHERE (SELECT COUNT(DISTINCT V.code) FROM Visit V JOIN Required R ON R.code=V.code WHERE V.id=C.id)=(SELECT COUNT(*) FROM Required) ORDER BY id');
assert.equal(qualified.all().length,3);assert.deepEqual(qualified.all(),countCoverage.all());
db.exec("INSERT INTO Required VALUES ('x'),('y')");
assert.deepEqual(qualified.all().map(row=>row.id),['B']);assert.deepEqual(qualified.all(),countCoverage.all());
answer('division-with-no-required-items','ACD');answer('relational-division-on-rows','C');db.close();

assert.deepEqual([(-1+3)/2,(3-(-1))/2],[1,2]);answer('margin-gap-one-dimensional','B');
assert([[[0,0],-1],[[-1,0],-1],[[2,0],1],[[3,2],1]].every(([x,y])=>y*(dot([1,0],x)-1)>=1));answer('minimum-norm-horizontal-pair',1);
assert.equal(Math.min(...[-1,1].map(Math.abs)),1);answer('margin-scale-parallel-feature','ACD');
const centerChoice=scale=>[[0,0],[4,4]].map(([x,y])=>(3-x)**2+scale**2*(1.5-y)**2);
assert(centerChoice(1)[1]<centerChoice(1)[0]&&centerChoice(2)[0]<centerChoice(2)[1]);
answer('cluster-assignment-changes-with-scale','D');
const pairSSE=(a,b)=>[a,b].map(point=>squared(point.map((x,i)=>x-(a[i]+b[i])/2))).reduce((x,y)=>x+y);
answer('kmeans-compare-partitions',2*(pairSSE([0,0],[0,3])-pairSSE([0,0],[2,0])));

for(const name of ['KV_REST_API_URL','UPSTASH_REDIS_REST_URL','aleph_KV_REST_API_URL']) assert(!process.env[name]);
process.env.ALEPH_DIAGNOSTIC_MEMORY='1';
const now=Date.now(),attempt=randomUUID(),{publicKey,privateKey}=generateKeyPairSync('ed25519');
const adminToken=mintStudyAdminToken(privateKey,'user-priyanka',now);
const {url}=await mockReceiptAction({action:'link',paperId:repairPaper,adminToken},now,publicKey);
const token=url.split('#sync=')[1];
const source=Object.fromEntries(paper.map((q,i)=>[q.number,q.type==='NAT'?String(key[i].answer[0]):key[i].answer]));
for(const q of repairSets[0].anchors) delete source[q];
source[39]=['A'];
await mockReceiptAction({action:'submit',paperId:repairPaper,token,attemptId:attempt,started:now-60000,finished:now-100,answers:source},now,publicKey);
const call=(action,data={})=>mockFeedbackAction({action,paperId:repairPaper,attempt,token,...data},{publicKey,now});
const beforeView=await call('curated-view');
assert.equal(beforeView.sets[0].ready,false);
assert(!Object.hasOwn(beforeView.sets[0],'questions'));
assert.equal((await call('curated-view',{adminToken})).sets[0].questions[0].mentorGuide.answer[0],18);
const input={set:'subspaces',question:'projection-residual'};
await assert.rejects(call('curated-hint',input),e=>e.status===409);
await assert.rejects(call('curated-answer',{...input,response:'18',work:'First step',withHelp:false,adminToken}),e=>e.status===403);
for(const number of repairSets[0].anchors) {
  await call('tutor-answer',{number,turn:0,answer:'I could not identify the relevant subspace.',coverage:'not-covered',exposure:'no'});
  await call('tutor-advance',{number});
}
const ready=(await call('curated-view')).sets[0];
assert(ready.ready);
assert(ready.questions.every(q=>!Object.hasOwn(q,'answer')&&!Object.hasOwn(q,'hint')));
const {item:hinted}=await call('curated-hint',input);
assert(hinted.usedHint&&!Object.hasOwn(hinted,'answer'));
const {item:saved}=await call('curated-answer',{...input,response:'18',work:'I projected onto the direction first.',withHelp:false});
assert(saved.submission.assisted&&saved.submission.correct&&saved.why);
const {item:independent}=await call('curated-answer',{set:'subspaces',question:'nested-projections',response:['C','A'],
  work:'I checked each direction in the nested subspaces.',withHelp:false});
assert(!independent.submission.assisted&&independent.submission.correct);
const {item:retried}=await call('curated-answer',{...input,response:'2',work:'A second try.',withHelp:false});
assert.equal(retried.submission.response,'18');
const {attempts}=await call('study');
assert.deepEqual(attempts[0].curatedPractice[0],{id:'subspaces',title:'Projections and subspaces',subject:'Linear Algebra',
  total:5,attempted:2,correct:2,independent:1});
assert((await readFile(new URL('../mock-prep/remedial-page.mjs',import.meta.url),'utf8')).includes('targeted-repair.html'));
console.log('Verified 30 worked variations, SQL and numerical replays, per-set diagnostic gates, first attempts, and preparedness evidence.');
