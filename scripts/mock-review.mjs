import {approvedTimedPractice,needsReview} from '../mock-prep/forecast-release.js';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {mockKeyRow,gradePracticeResponse} from '../api/_mock-receipts.js';
import {gradeQuestion} from '../mock-prep/mock-01/scoring.mjs';
import {blindPacket} from '../gate-da-eval/evaluators/blind.mjs';
import {SUBJECTS,evaluate} from '../gate-da-eval/evaluators/paper.mjs';
import {loadReference} from '../gate-da-eval/evaluators/reference.mjs';
import {verifyKey,questionFingerprint} from '../gate-da-eval/evaluators/key.mjs';
import {earlierMockQuestions} from '../gate-da-eval/evaluators/mock-bank.mjs';

const root=new URL('../',import.meta.url);
export const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const letters=[...'ABCD'];
const expectedWeights=[15,18,10,6,16,14,14,7];
const subjects=SUBJECTS;

export async function candidate(id) {
  assert(/^gate-da-mock-\d{2,}$/.test(id),'Use a canonical mock id');
  const folder=new URL('mock-prep/mock-'+id.split('-').at(-1)+'/',root);
  const {paper}=await import(new URL('paper.mjs',folder));
  const {key}=await import(new URL('key.mjs',folder));
  const tagPath=new URL('tags.js',folder);
  const {tags}=await import(await readFile(tagPath).then(()=>tagPath,e=>{
    if(e.code==='ENOENT')return new URL('tags.mjs',folder);
    throw e;
  }));
  const blueprint=paper.map((q,i)=>({number:q.number,type:q.type,marks:q.marks,subject:tags[i].subject,skill:tags[i].skill.trim()}));
  const questions=paper.map((q,i)=>({number:q.number,format:q.type,marks:q.marks,subject:tags[i].subject,
    prompt:q.prompt,...(q.options?{options:q.options}:{}),key:key[i].answer}));
  return {id,folder,paper,key,tags,blueprint,revisionId:digest({paper,key,blueprint}),
    form:{id,durationMinutes:180,questions}};
}

// Check both the browser's marking rule and the table used by Aleph's receipt service.
export function compareScoring(c,lookup=mockKeyRow) {
  const {paper,key,tags,id}=c;
  assert.equal(paper.length,65);
  assert.equal(key.length,65);
  assert.equal(tags.length,65);
  let thirds=0,choices=0,numbers=0;
  for(const [i,q] of paper.entries()){
    const n=i+1,k=key[i],at=id+' Q'+n;
    assert(q.number===n&&k.number===n&&tags[i].number===n&&k.why.trim()&&q.prompt.trim(),at);
    const [type,marks,answer]=lookup(id,n)??[];
    assert.deepEqual(q.marks,n<=5||n>=11&&n<=35?1:2,at+' marks');
    assert.equal(tags[i].subject==='General Aptitude',n<=10,at+' section');
    assert(['NAT','MCQ','MSQ'].includes(type),at);
    assert.equal(type,q.type,at);
    assert.equal(marks,q.marks,at);
    assert.deepEqual(answer,k.answer,at+' browser/server grading difference');
    assert(gradeQuestion(q,answer).skipped,at);
    const compare=response=>{
      const browser=gradeQuestion(q,answer,response);
      const server=gradePracticeResponse({type,marks,answer},response);
      assert.equal(server.thirds,browser.thirds,at+' penalty mismatch');
      assert.equal(server.correct,browser.correct,at+' outcome mismatch');
      return browser;
    };
    if(type==='NAT'){
      const [low,high]=answer.map(Number);
      assert(Number.isFinite(low)&&Number.isFinite(high)&&low<=high,at);
      for(const x of [low,high,(low+high)/2])assert(compare(String(x)).correct,at);
      for(const x of [low-.001,high+.001])assert(!compare(String(x)).correct,at);
      numbers++;
    }else{
      for(let mask=0;mask<16;mask++){
        const response=letters.filter((_,i)=>mask>>i&1);
        if(type==='MCQ'&&response.length>1)continue;
        const exact=response.length===answer.length&&answer.every(a=>response.includes(a));
        assert.equal((response.length?compare(response):gradeQuestion(q,answer,response)).thirds,
          exact?marks*3:type==='MCQ'&&response.length?-marks:0,at);
        choices++;
      }
    }
    thirds+=gradeQuestion(q,answer,type==='NAT'?String(answer[0]):answer).thirds;
  }
  assert.equal(thirds,300);
  for(const [items,split] of [[paper.slice(0,10),[10,0,0]],[paper.slice(10,35),[13,6,6]],[paper.slice(35),[12,9,9]]]){
    assert.deepEqual(['MCQ','MSQ','NAT'].map(type=>items.filter(q=>q.type===type).length),split,'Question-format split');
  }
  assert.deepEqual(subjects.map(s=>c.blueprint.reduce((acc,r)=>acc+(r.subject===s?r.marks:0),0)),expectedWeights);
  return {rows:65,choices,numbers,marks:thirds/3};
}

export async function assess(c,review={}) {
  const questions=c.form.questions;
  if(Object.keys(review).length)assert.equal(review.revisionId,c.revisionId,'Review refers to a different form');
  const records=new Map((review.items??[]).map(item=>[item.number,item]));
  assert.equal(records.size,review.items?.length??0,'Duplicate review number');
  for(const number of records.keys())assert(Number.isInteger(number)&&number>=1&&number<=65,'Unexpected review number');
  const items=questions.map(q=>({number:q.number,...records.get(q.number)}));
  const replayed=[];
  if(c.id==='gate-da-mock-05'){
    const {replay,checkedRevision}=await import('./check-mock-05-math.mjs');
    assert.equal(c.revisionId,checkedRevision,'Refresh mathematical proofs for this revised Mock 5.');
    for(const {number,answer,optionTruth,proof} of replay(questions)){
      const q=questions[number-1];
      const actual=q.format==='NAT'?[answer,answer]:[...answer];
      const expected=q.format==='NAT'?q.key:q.key.slice().sort();
      assert.deepEqual(actual,expected,'Second pass disagrees with Q'+number);
      // Only executable derivations receive rubric credit. A desk check is never a blind solve.
      if([10,18,19,21,25,28,32,38,46,50,51,54,56,57,60,61].includes(number)){
        const v={method:'executable-replay',status:'verified',proof,questionFingerprint:questionFingerprint(q),
          ...(q.format==='NAT'?{value:answer,acceptable:[answer,answer],
            toleranceReason:'An exact integer was requested. Both numerical endpoints must equal the computed integer.'}:{optionTruth})};
        const check=verifyKey(q,v);
        assert.equal(check.status,'verified','Q'+number+' '+check.reason);
        replayed.push(number);
        if(!items[number-1].verification)items[number-1].verification=v;
      }
    }
  }
  const earlier=earlierMockQuestions(c.id);
  for(let i=3;i<Number(c.id.split('-').at(-1));i++){
    const old=await candidate('gate-da-mock-'+String(i).padStart(2,'0'));
    for(const x of old.form.questions)earlier.push({...x,id:old.id+'-Q'+x.number,concept:old.tags[x.number-1].skill});
  }
  if(review.comparison)assert.equal(review.comparison.revisionId,c.revisionId,'Stale comparison');
  const result=evaluate(c.form,{...review,protocol:'blind-v1',items},loadReference(),{earlier});
  return {result,replayed};
}

export function requireApproval(c,review,result){
  assert.equal(review.revisionId,c.revisionId,'Bind the review to the current form');
  assert.equal(review.protocol,'blind-v1','The full blind review protocol is required');
  const practice=approvedTimedPractice(c.id,c.revisionId,digest(review));
  if(practice) {
    assert.equal(result.verdict,'revise');
    assert.equal(result.findings.length,1,'Only first-pass timing can be pending');
    assert.equal(result.findings[0].code,'missing-first-pass');
    assert.equal(result.timing.trial,null);
    assert.equal(review.timedTrial,undefined);
  } else assert.equal(result.verdict,'accept','Rubric verdict '+result.verdict+'. Resolve the findings before release.');
  assert.equal(result.correctness.verified,65,'Unverified answer key');
  assert.equal(result.syllabus.assessed,65,'Incomplete syllabus coverage');
  assert.equal(result.questions.length,65);
  assert.equal(result.reviewCoverage.levelCount,55);
  assert.equal(result.reviewCoverage.archetypeCount,55);
  assert.equal(result.reviewCoverage.signatures,55);
  assert.equal(review.items.length,65);
  assert.equal(result.protocol,'blind-v1');
  assert.equal(result.questions.filter(q=>q.subject!=='General Aptitude').length,55);
  assert(!review.items.some(item=>item.issues?.length),'Clear all outstanding defect reports.');
  assert.equal(result.timing.trial?.evidence,review.timedTrial?.evidence);
  for(const item of review.items)assert(item.verification?.proof?.trim()&&item.syllabus?.evidence?.trim(),
    'Each independent proof and syllabus decision needs a record.');
  assert.equal(new Set(review.items.map(row=>row.number)).size,65);
  const quality=result.questions.map(q=>q.quality.score);
  assert(quality.every(Number.isFinite),'Provide every item score.');
  assert(review.adjudicator?.trim(),'A named adjudicator is required.');
  if(needsReview(c.id)) {
    assert.equal(review.comparison?.revisionId,c.revisionId,'Use comparison ratings from this exact form');
    assert.equal(result.profiles.comparison?.length,2,'Attach the two historical comparisons');
  }
  if(!practice) assert(review.timedTrial?.participants>0 && review.timedTrial.firstPassMinutes>0 &&
    review.timedTrial.firstPassMinutes<=160 && review.timedTrial.evidence?.trim(),'Attach a prepared first pass within the timing budget');
  assert.deepEqual(result.formatCounts,{MCQ:35,MSQ:15,NAT:15});
  for(const row of result.questions){
    assert(row.blindRoute?.complete && !row.blindRoute.mismatches.length,'Blind routes unresolved at Q'+row.number);
    assert(row.reviewedForDefects&&row.syllabus==='in'&&row.quality.assessed===75,'Incomplete item audit at Q'+row.number);
    const item=review.items.find(x=>x.number===row.number);
    assert(item.verification?.method==='independent-solver'||item.verification?.method==='executable-replay',
      'Provide a separate revision-bound proof for Q'+row.number);
    assert(item.syllabus?.evidence?.trim() && item.verification.proof.trim());
    assert(item.blindSolves.every(r=>r.fingerprint===questionFingerprint(c.form.questions[row.number-1])),
      'Stale blind attempt in Q'+row.number);
    const names=item.blindSolves.filter(r=>r.fingerprint===questionFingerprint(c.form.questions[row.number-1]))
      .map(r=>r.solver.trim().toLowerCase().replace(/\\s+/g," "));
    assert(names.length===new Set(names).size && !names.includes(review.adjudicator.trim().toLowerCase()) && new Set(names).size>=3,'Require three distinct blind solvers on Q'+row.number);
  }
  return practice?{mode:'timed-practice',timingStatus:'pending'}:{};
}

export async function inspect(id,{file,packetOnly=false,assessOnly=false}={}){
  const c=await candidate(id);
  if(packetOnly)return blindPacket(c.form.questions);
  const grading=compareScoring(c);
  const review=file?JSON.parse(await readFile(file,'utf8')):{};
  const {result,replayed}=await assess(c,review);
  const summary={id,revisionId:c.revisionId,grading,verdict:result.verdict,
    correctness:result.correctness,trial:result.timing?.trial??null,replays:replayed.length,
    syllabus:result.syllabus,coverage:result.reviewCoverage,issues:result.findings,
    depth:result.profiles?.depth,comparison:result.profiles?.comparison,observations:result.profiles?.observations};
  if(!assessOnly)requireApproval(c,review,result);
  return summary;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const [id,mode,file]=process.argv.slice(2);
  assert(['--packet','--audit','--require'].includes(mode),
    'Usage: node scripts/mock-review.mjs gate-da-mock-NN --packet | --audit [review.json] | --require review.json');
  const result=await inspect(id,{file,packetOnly:mode==='--packet',assessOnly:true});
  console.log(JSON.stringify(result,null,2));
  if(mode==='--require'){
    if(!file)throw Error('Provide the completed blind-v1 review evidence.');
    const form=await candidate(id);
    const records=JSON.parse(await readFile(file,'utf8'));
    const {result:report}=await assess(form,records);
    requireApproval(form,records,report);
  }
}
