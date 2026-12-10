import assert from "node:assert/strict";
import {freeze, newMock, parseMarks, readBackup, seconds, summary, validateMark, validateSnapshot} from "../mock-prep/model.mjs";

const mock=newMock({title:"Practice paper",provider:"Synthetic",date:"2026-12-12",count:4},"synthetic-mock");
assert.equal(validateSnapshot(mock.rows).length,4);
assert.equal(seconds("1:35"),95);
assert.equal(seconds("1:60"),null);
assert.equal(parseMarks("−2/3"),-2/3);
assert.equal(parseMarks("1/0"),null);
for (const row of mock.rows) {
  Object.assign(row,{subject:"Machine Learning",topic:"Validation",action:"answered",answer:"A",confidence:"sure",timing:"unknown"});
}
Object.assign(mock.rows[1],{confidence:"guessing",timing:"estimate",time:"1:35"});
assert.equal(validateSnapshot(mock.rows)[0].number,2);
mock.rows[1].note="Selected A after ruling out two choices.";
Object.assign(mock.rows[2],{action:"skipped"});
assert.deepEqual(validateSnapshot(mock.rows),[]);
const locked=freeze(mock,"2026-12-12T20:00:00Z");
assert.equal(locked.rows[2].answer,"");
assert.equal(mock.rows[2].answer,"A");
assert.throws(()=>freeze(locked));
assert.throws(()=>validateMark(locked.rows[0],{possible:"2",earned:"-2/3",coverage:"covered",kind:"slip",note:""}),/short note/);
assert.throws(()=>validateMark(locked.rows[2],{possible:"2",earned:"-2/3",coverage:"covered",kind:"uncertain",note:""}),/skipped/);
locked.marked={
  1:{status:"scored",possible:"2",earned:"-2/3",coverage:"covered",kind:"slip",note:"I copied the wrong sign."},
  2:{status:"scored",possible:"1",earned:"0",coverage:"not-yet-covered",kind:"",note:""},
  3:{status:"scored",possible:"1",earned:"0",coverage:"covered",kind:"decision",note:"I ran out of time."},
  4:{status:"void",possible:"",earned:"",coverage:"",kind:"",note:""}
};
const totals=summary(locked);
assert.equal(totals.possible,4);
assert.equal(totals.earned,-2/3);
assert(Math.abs(totals.lost-14/3)<1e-10);
assert.equal(totals.penalties,2/3);
assert.equal(totals.uncovered,1);
assert.deepEqual(totals.retest,[1,2]);
assert.deepEqual(readBackup(JSON.parse(JSON.stringify({version:1,mocks:[locked]}))),[locked]);
assert.throws(()=>readBackup({version:1,mocks:[locked,locked]}),/invalid mock/);
assert.throws(()=>readBackup({version:1,mocks:[{...locked,snapshot:null}]}),/invalid marking data/);
console.log("Verified snapshot, question timing, official scores, negative marking, coverage, retest list and backups.");
