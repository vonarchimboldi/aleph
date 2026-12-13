import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {paper} from '../mock-prep/mock-02/paper.mjs';
import {key} from '../mock-prep/mock-02/key.mjs';
import {mockTwoKey} from '../api/_mock-two-key.js';
import {tags} from '../mock-prep/mock-02/tags.mjs';
import {durationMs,gradeQuestion} from '../mock-prep/mock-01/scoring.mjs';

const subjects = {};
const levels = {};
const formats = {};
const correct = n => key[n-1].answer;
assert.equal(durationMs,180*60000);
assert.equal(paper.length,65);
assert.equal(key.length,paper.length);
assert.equal(tags.length,paper.length);
assert.deepEqual(mockTwoKey,paper.map((question,i)=>[question.type,question.marks,key[i].answer]));
let score=0;
for (const [i,question] of paper.entries()) {
  const {number,marks,type,options,prompt}=question, tag=tags[i], answer=correct(number);
  assert.equal(number,i+1);
  assert.equal(key[i].number,number);
  assert.equal(tag.number,number);
  assert(prompt.trim() && key[i].why.trim() && tag.skill.trim());
  assert.equal(marks,i<5 || (i>=10 && i<35) ? 1 : 2);
  assert((i<10)===(tag.subject==='General Aptitude'));
  (subjects[tag.subject]??=[0,0])[marks-1]++;
  (formats[type]??=[0,0])[marks-1]++;
  if (i>=10) (levels[tag.level]??=[0,0])[marks-1]++;
  if (type==='NAT') {
    assert.equal(options,undefined);
    assert.equal(answer.length,2);
    assert(Number.isSafeInteger(answer[0]));
    assert.equal(answer[0],answer[1]);
    assert.equal(gradeQuestion(question,answer,String(answer[0]+1)).earned,'0');
  } else {
    assert.equal(options.length,4);
    assert.equal(new Set(options).size,4);
    assert(options.every(value=>value.trim()));
    assert(answer.every(letter=>'ABCD'.includes(letter)));
    assert.equal(answer.length,new Set(answer).size);
    assert(type==='MCQ' ? answer.length===1 : answer.length>=2 && answer.length<4);
    if (type==='MSQ') assert.equal(gradeQuestion(question,answer,answer.slice(1)).earned,'0');
    if (type==='MCQ') assert.equal(gradeQuestion(question,answer,[answer[0]==='A'?'B':'A']).earned,'-'+marks+'/3');
  }
  score+=gradeQuestion(question,answer,type==='NAT'?String(answer[0]):answer).thirds;
}
assert.equal(score,300);
assert.deepEqual(subjects,{'General Aptitude':[5,5],'Probability and Statistics':[4,7],'Linear Algebra':[2,4],
  'Calculus and Optimization':[4,1],'Programming and DSA':[4,6],DBMS:[2,6],'Machine Learning':[4,5],AI:[5,1]});
assert.deepEqual(formats,{MCQ:[18,17],MSQ:[6,9],NAT:[6,9]});
assert.deepEqual(levels,{D1:[10,2],D2:[11,11],D3:[4,12],D4:[0,5]});

// Replay mark-bearing parts of the paper from the observations, not from the worked answers.
const fairBits=[0,1].flatMap(x=>[0,1].flatMap(y=>[0,1].map(z=>[x,y,z])));
const A=([x,y])=>x+y>0;
const B=([,y,z])=>y+z>0;
const joint=fairBits.filter(row=>A(row)&&B(row)).length/8;
const marginal=fairBits.filter(A).length/8;
const condition=fairBits.filter(([,y])=>y===0);
const implied=[marginal===3/4,joint===marginal**2,joint===5/8,
  condition.filter(row=>A(row)&&B(row)).length*condition.length===condition.filter(A).length*condition.filter(B).length];
assert.deepEqual(correct(14),[...'ABCD'].filter((_,i)=>implied[i]));

let states=new Map([['',1]]), waiting=0;
for (let step=0;step<450;step++) {
  const next=new Map();
  for (const [suffix,mass] of states) {
    waiting+=mass;
    for (const outcome of ['H','T']) {
      const stream=suffix+outcome;
      if (stream.endsWith('HTH')) continue;
      const keep=['HT','H',''].find(prefix=>stream.endsWith(prefix));
      next.set(keep,(next.get(keep)??0)+mass/2);
    }
  }
  states=next;
}
assert(Math.abs(correct(42)[0]-waiting)<1e-10);
const [u,v]=[1-5/3,2-5/3];
assert(Math.abs(correct(46)[0]-3*(u*u+2*v*v))<1e-12);
const h=1e-5, squared=(x,h)=>(x+h)**2-x**2;
assert(Math.abs(correct(47)[0]-squared(1.5,h)/h)<0.0001);

function traversals([from,to]) {
  const edges={s:['a','b'],a:['d'],b:['c'],c:[],d:[]};
  edges[from].push(to);
  Object.values(edges).forEach(children=>children.sort());
  const dfs=[], bfs=['s'];
  function visit(node) {
    if (dfs.includes(node)) return;
    dfs.push(node);
    edges[node].forEach(visit);
  }
  visit('s');
  for (const node of bfs) for (const child of edges[node]) if (!bfs.includes(child)) bfs.push(child);
  return (dfs.indexOf('c')<dfs.indexOf('d'))!==(bfs.indexOf('c')<bfs.indexOf('d'));
}
const extraEdges=['sc','ab','ac','dc'];
assert.deepEqual(correct(52),[...'ABCD'].filter((_,i)=>traversals(extraEdges[i])));
let left=0,right=1, equal=0;
for (let i=0;i<2027;i++) {
  [left,right]=[right,(left+right)%3];
  equal+=Number(left===right);
}
assert.equal(correct(53)[0],equal);

const db=new DatabaseSync(':memory:',{returnArrays:true});
db.exec(`
  CREATE TABLE T(g,v);
  INSERT INTO T VALUES ('a',2),('a',NULL),('a',2),('b',NULL),('c',1);
  CREATE TABLE A(id); CREATE TABLE B(aid,v);
  INSERT INTO A VALUES (1),(2),(3); INSERT INTO B VALUES (1,9),(1,9),(2,NULL);
`);
const groups=db.prepare('SELECT g,COUNT(v) FROM T GROUP BY g HAVING COUNT(*)>=1').all();
const groupOptions=[['a',2],['a',3],['b',0],['c',1]];
assert.deepEqual(correct(55),[...'ABCD'].filter((_,i)=>groups.some(row=>JSON.stringify(row)===JSON.stringify(groupOptions[i]))));
const rows=db.prepare('SELECT A.id,COUNT(*),COUNT(DISTINCT B.v) FROM A LEFT JOIN B ON A.id=B.aid GROUP BY A.id ORDER BY A.id').all();
assert.equal(correct(57).length,1);
assert.equal(paper[56].options['ABCD'.indexOf(correct(57)[0])],rows.map(row=>'('+row.join(',')+')').join(', '));
db.close();
const outsideOverlap = Array.from({length:5},(_,count)=>4+5-count);
assert.equal(correct(59)[0],8+Math.min(...outsideOverlap));

const costs = [[false,true],[true,false],[true,true],[false,false]].map(([low,high])=>
  (low ? .64 : 3*.08)+(high ? .16 : 3*.12));
assert.equal(correct(64)[0],'ABCD'[costs.indexOf(Math.min(...costs))]);
const agree = (p,q)=>p*q+(1-p)*(1-q);
const yes = (1/3)*agree(.75,.75);
const posterior = yes/(yes+(2/3)*agree(.75,.25));
const ratios = [1/3,3/8,5/11,5/8];
assert(Math.abs(ratios['ABCD'.indexOf(correct(65)[0])]-posterior)<1e-12);
console.log('Mock 2 matches the blueprint and GATE marking. Replayed selected probability, algebra, calculus, traversal, SQL, and ML keys.');
