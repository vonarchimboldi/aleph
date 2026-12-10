import assert from "node:assert/strict";
import {paper} from "../mock-prep/mock-01/paper.mjs";
import {key} from "../mock-prep/mock-01/key.mjs";
import {tags} from "../mock-prep/mock-01/tags.mjs";
import {gradeQuestion, durationMs, validNumeric} from "../mock-prep/mock-01/scoring.mjs";
import {newMock, freeze, readBackup, summary} from "../mock-prep/model.mjs";

assert.equal(durationMs, 10800000);
assert.equal(paper.length,65);
assert.equal(key.length,65);
assert.equal(tags.length,65);
const distribution=new Map();
const correct={};
const rowsOfMarks=weight=>Object.fromEntries(["MCQ","MSQ","NAT"].map(type=>
  [type,paper.slice(10).filter(q=>q.type===type&&q.marks===weight).length]));
assert.deepEqual(rowsOfMarks(1),{MCQ:12,MSQ:6,NAT:7});
assert.deepEqual(rowsOfMarks(2),{MCQ:11,MSQ:8,NAT:11});
for(const [index,q] of paper.entries()) {
  const {answer,why,number}=key[index], tag=tags[index];
  assert.equal(q.number,index+1);
  assert.equal(number,q.number);
  assert.equal(tag.number,q.number);
  assert(q.prompt.trim()&&why.trim()&&tag.skill.trim());
  assert.equal(q.marks,q.number<=5||q.number>=11&&q.number<=35?1:2);
  assert(!Object.hasOwn(q,"answer") && !Object.hasOwn(q,"why") && !Object.hasOwn(q,"subject"));
  if(q.type==="NAT") {
    assert(!q.options && answer.length===2 && answer.every(Number.isFinite) && answer[0]<=answer[1]);
    assert(validNumeric(String(answer[1])));
    correct[q.number]=String(answer[1]);
    assert.equal(gradeQuestion(q,answer,String(answer[0])).thirds,q.marks*3);
    assert.equal(gradeQuestion(q,answer,String(answer[1]+1)).thirds,0);
  } else {
    assert.equal(new Set(q.options).size,4);
    assert(answer.every(letter=>/^[ABCD]$/.test(letter)));
    assert.equal(new Set(answer).size,answer.length);
    if(q.type==="MCQ") {
      assert.equal(answer.length,1);
      const wrong=[..."ABCD"].find(letter=>!answer.includes(letter));
      assert.equal(gradeQuestion(q,answer,[wrong]).thirds,-q.marks);
    } else {
      assert(answer.length>1);
      assert.equal(gradeQuestion(q,answer,answer.slice(1)).thirds,0);
      assert.equal(gradeQuestion(q,answer,[answer[0],answer[0]]).thirds,0);
    }
    correct[q.number]=[...answer].reverse();
  }
  assert.equal(gradeQuestion(q,answer,correct[q.number]).thirds,q.marks*3);
  assert.equal(gradeQuestion(q,answer,undefined).thirds,0);
  const group=distribution.get(tag.subject)||[0,0];
  group[0]++;
  group[1]+=q.marks;
  distribution.set(tag.subject,group);
}
assert.deepEqual([...distribution.values()],[[10,15],[11,18],[6,10],[5,6],[10,16],[8,14],[9,14],[6,7]]);
assert.equal(Object.keys(correct).length,65);
assert.equal(paper.reduce((count,q)=>count+q.marks,0),100);
// Spot checks independent of the scoring code.
assert.equal(key[6].answer.join(""),"D");
assert.equal(key[39].answer.join(""),"C");
assert.equal(key[43].answer.join(""),"D");
assert.deepEqual(key[50].answer,["A","C"]);
assert.equal(key[56].answer[0],-18);
assert.equal(key[57].answer[0],4);
assert.equal(key[58].answer[0],24);
assert.equal(key[59].answer[0],26);
const log=newMock({title:"Synthetic timed mock",provider:"Aleph",date:"2026-12-11",count:65});
log.paper="gate-da-mock-01";
Object.assign(log.rows[0],{subject:tags[0].subject,topic:tags[0].skill,action:"answered",
  answer:"A",confidence:"sure",timing:"recorded-in-aleph",time:"9"});
for(const row of log.rows.slice(1)){
  Object.assign(row,{subject:tags[row.number-1].subject,topic:tags[row.number-1].skill,
    action:"skipped",timing:"unknown"});
}
const frozen=freeze(log);
for(const [index,row] of frozen.rows.entries()){
  const q=paper[index];
  const earned=gradeQuestion(q,key[index].answer,row.answer).earned;
  frozen.marked[q.number]={status:"scored",possible:String(q.marks),earned,coverage:"unknown",
    kind:"uncertain",note:"",automatic:true};
}
assert.equal(summary(frozen).possible,100);
assert.equal(summary(frozen).earned,-1/3);
assert.deepEqual(summary(frozen).retest,[1]);
assert.deepEqual(readBackup({version:1,mocks:[frozen]}),[frozen]);
console.log("Verified the 65-question blueprint, three marking modes, timer, and end-to-end log score invariants.");
