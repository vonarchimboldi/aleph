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

const {gateSubjects, preparedness}=await import("../mock-prep/preparedness-model.mjs");
function paper(day,questions) {
  const item=newMock({title:"Mock "+day,provider:"Synthetic",date:"2026-12-"+day,count:questions.length},"mock-"+day);
  questions.forEach(([subject,topic],i)=>Object.assign(item.rows[i],{
    subject,topic,action:"answered",answer:"B",timing:"unknown",confidence:"sure"
  }));
  const sealed=freeze(item);
  questions.forEach(([, , possible, earned, coverage="covered",kind="uncertain"],i)=>{
    sealed.marked[i+1]={status:"scored",possible,earned,coverage,kind,note:"Recorded after marking."};
  });
  return sealed;
}
const a=paper("11",[
  ["Linear Algebra","Row reduction","2","0"],
  ["Linear Algebra","Eigenvalues","2","2"],
  ["Machine Learning","PCA","1","0","not-yet-covered"]
]);
const b=paper("12",[
  ["Linear Algebra","  ROW   reduction ","2","-2/3"],
  ["Linear Algebra","Eigenvalues","1","1"],
  ["Probability and Statistics","Counting","2","2","unknown"]
]);
const c=paper("13",[["Linear Algebra","Determinants","2","2"],["AI","Search","1","1"]]);
const d=paper("14",[["DBMS","SQL","2","2"],["Other","Unmapped","1","1"]]);
const partial=paper("15",[["DBMS","SQL","2","2"],["AI","Search","1","1"]]);
delete partial.marked[2];
const report=preparedness([d,b,partial,a,c]);
assert.equal(gateSubjects.length,8);
assert.deepEqual(report.selected.map(mock=>mock.id),["mock-14","mock-13","mock-12"]);
assert.equal(report.awaiting.length,1);
assert.equal(report.offSyllabus.length,1);
assert.equal(report.repeated.length,0);
assert.equal(report.result.find(row=>row.subject==="Probability and Statistics").level.label,"Coverage unclear");
assert.equal(report.result.find(row=>row.subject==="Machine Learning").level.label,"No marked evidence");
const all=preparedness([d,b,partial,a,c],"all");
assert.equal(all.repeated.length,1);
assert.equal(all.repeated[0].askedIn,2);
assert.equal(all.repeated[0].questions[0].number,1);
const linear=all.result.find(row=>row.subject==="Linear Algebra");
assert.equal(linear.covered.count,5);
assert.equal(linear.covered.askedIn,3);
assert(Math.abs(linear.covered.earned-(5-2/3))<1e-8);
assert.equal(linear.covered.possible,9);
assert.equal(linear.limited,false);
assert.equal(linear.level.label,"Repair needed");
const ml=all.result.find(row=>row.subject==="Machine Learning");
assert.equal(ml.uncovered.lost,1);
assert.equal(ml.covered.rate,null);
assert.equal(ml.level.label,"Not yet covered");
assert.equal(preparedness([]).result.every(row=>row.level.label==="No marked evidence"),true);
console.log("Verified recent and all views, exclusion of partly marked mocks, syllabus coverage and repeat-loss evidence.");
