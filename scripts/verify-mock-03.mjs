import assert from 'node:assert/strict';
import {generateKeyPairSync, randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {mockReceiptAction, timedMockCompletions} from '../api/_mock-receipts.js';
import {mockFeedbackAction} from '../api/_mock-feedback.js';
import {mockThreeKey} from '../api/_mock-three-key.js';
import {gradeQuestion, durationMs} from '../mock-prep/mock-01/scoring.mjs';
import {paper} from '../mock-prep/mock-03/paper.mjs';
import {key} from '../mock-prep/mock-03/key.mjs';
import {tags} from '../mock-prep/mock-03/tags.js';
import {mintStudyAdminToken} from './study-admin.mjs';

const choices = 'ABCD';
const counts = new Map();
const fullAnswers = {};
let thirds = 0;
assert.equal(durationMs, 180 * 60 * 1000);
assert.equal(paper.length, 65);
assert.equal(key.length, 65);
assert.equal(tags.length, 65);
assert.deepEqual(mockThreeKey, paper.map((question, i) => [question.type, question.marks, key[i].answer]));
for (const [i, question] of paper.entries()) {
  const {number, marks, type, options, prompt} = question;
  const {answer, why} = key[i];
  assert.equal(number, i + 1);
  assert.equal(key[i].number, number);
  assert.equal(tags[i].number, number);
  assert.equal(marks, i < 5 || (i >= 10 && i < 35) ? 1 : 2);
  assert.equal(tags[i].subject === 'General Aptitude', i < 10);
  assert(prompt.trim() && why.trim() && tags[i].skill.trim());
  for (const group of [tags[i].subject, type]) counts.set(group, (counts.get(group) ?? 0) + (group === type ? 1 : marks));
  assert.equal(gradeQuestion(question, answer).thirds, 0);
  if (type === 'NAT') {
    assert.equal(options, undefined);
    assert.equal(answer.length, 2);
    assert(Number.isFinite(answer[0]));
    assert.equal(answer[0], answer[1]);
    fullAnswers[number] = String(answer[0]);
    assert.equal(gradeQuestion(question, answer, String(answer[0] + 1)).thirds, 0);
  } else {
    assert.equal(options.length, 4);
    assert.equal(new Set(options).size, 4);
    assert(options.every(option => option.trim()));
    assert(answer.every(letter => choices.includes(letter)));
    assert.equal(new Set(answer).size, answer.length);
    assert(type === 'MCQ' ? answer.length === 1 : answer.length > 1 && answer.length < 4);
    fullAnswers[number] = answer;
    const wrong = type === 'MCQ' ? [choices.replace(answer[0], '')[0]] : answer.slice(1);
    assert.equal(gradeQuestion(question, answer, wrong).thirds, type === 'MCQ' ? -marks : 0);
  }
  thirds += gradeQuestion(question, answer, fullAnswers[number]).thirds;
}
assert.equal(thirds, 300);
assert.deepEqual(Object.fromEntries(counts), {MCQ: 33, MSQ: 16, NAT: 16, 'General Aptitude': 15,
  'Probability and Statistics': 18, 'Linear Algebra': 10, 'Calculus and Optimization': 6,
  'Programming and DSA': 16, DBMS: 14, 'Machine Learning': 14, AI: 7});

const verified = new Set();
function check(number, expected) {
  assert.deepEqual(key[number - 1].answer, typeof expected === 'number' ? [expected, expected] : [...expected], 'Q' + number);
  verified.add(number);
}
function option(number, text) {
  const index = paper[number - 1].options.indexOf(String(text));
  assert(index >= 0, 'Q' + number + ' is missing option ' + text);
  check(number, choices[index]);
}
function permutations(items) {
  if (!items.length) return [[]];
  return items.flatMap((item, i) => permutations(items.filter((_, j) => j !== i)).map(row => [item, ...row]));
}

option(2, (120 * 90 / 100) + '%');
option(6, 2 + (1 - 2 * (1 / 6 + 1 / 12)) * 12);
option(7, (40 * 72 - 16 * 60) / 24);
option(9, permutations([...choices]).filter(row => row.indexOf('A') < row.indexOf('C')
  && row.indexOf('B') + 1 === row.indexOf('D') && row.at(-1) !== 'C').length);
option(10, permutations([0, 1, 2, 3, 4]).map(row => row.slice(0, 3).join(''))
  .filter((row, i, rows) => row[0] !== '0' && Number(row) % 5 === 0 && rows.indexOf(row) === i).length);
const dice = Array.from({length: 36}, (_, i) => [1 + Math.floor(i / 6), 1 + i % 6]).filter(([a, b]) => a + b === 8);
option(11, dice.filter(row => row.includes(5)).length + '/' + dice.length);
check(18, Array(4).fill(12 / 16).reduce((sum, variance) => sum + variance, 0));
check(21, 1 / (1 + 1 / 4));
const bits = [false, true];
const logicalOptions = [(p,q) => !p || q, (p,q) => q || !p, (p,q) => !q || p, (p,q) => p && q];
check(22, [...choices].filter((_, i) => bits.every(p => bits.every(q => logicalOptions[i](p,q) === (!p || q)))).join(''));
check(24, Math.max(...[-4, 3, 0].map(Math.abs)));
check(26, Array.from({length: 4}, (_, i) => i + 1)
  .flatMap(i => Array.from({length: 5 - i}, (_, j) => (2 * i + j) % 2)).reduce((sum, value) => sum + value, 0));
const levels = [3, 8, 5, 6];
option(34, Math.max(Math.min(...levels.slice(0, 2)), Math.min(...levels.slice(2))));
const flag = p => [[1, 1], [1, 0], [0, 1]].reduce((sum, row) => sum + row.reduce((mass, x) => mass * (x ? p : 1 - p), 1), 0);
assert(Math.abs(flag(.75) / (flag(.75) + flag(.5)) - 5 / 9) < 1e-12);
option(36, '5/9');

const db = new DatabaseSync(':memory:', {returnArrays: true});
db.exec(`CREATE TABLE T(v); INSERT INTO T VALUES (2), (5), (NULL);
  CREATE TABLE R(id PRIMARY KEY); INSERT INTO R VALUES (1), (2);
  CREATE TABLE S(rid,enabled); INSERT INTO S VALUES (1,1), (1,1), (2,0), (NULL,1);
  CREATE TABLE Candidate(c PRIMARY KEY); INSERT INTO Candidate VALUES (1), (2);
  CREATE TABLE Required(r PRIMARY KEY);
  CREATE TABLE Visit(c,r);`);
option(15, db.prepare('SELECT COUNT(*) FROM T WHERE NOT (v=2)').get()[0]);
const exists = 'SELECT id FROM R WHERE EXISTS (SELECT 1 FROM S WHERE S.rid=R.id AND S.enabled=1)';
const join = 'FROM R JOIN S ON R.id=S.rid WHERE S.enabled=1';
assert.deepEqual(db.prepare(exists).all(), db.prepare('SELECT DISTINCT R.id ' + join).all());
db.exec('DELETE FROM S WHERE rid IS NULL');
assert.notDeepEqual(db.prepare(exists).all(), db.prepare('SELECT R.id ' + join).all());
db.exec('DELETE FROM S WHERE rowid IN (SELECT MAX(rowid) FROM S GROUP BY rid, enabled HAVING COUNT(*)>1)');
assert.deepEqual(db.prepare(exists).all(), db.prepare('SELECT R.id ' + join).all());
check(39, 'ABD');
const absence = `SELECT c FROM Candidate WHERE NOT EXISTS
  (SELECT 1 FROM Required WHERE NOT EXISTS (SELECT 1 FROM Visit WHERE Visit.c=Candidate.c AND Visit.r=Required.r)) ORDER BY c`;
const countCoverage = `SELECT c FROM Candidate WHERE (SELECT COUNT(DISTINCT Visit.r) FROM Visit JOIN Required
  ON Visit.r=Required.r WHERE Visit.c=Candidate.c)=(SELECT COUNT(*) FROM Required) ORDER BY c`;
assert.deepEqual(db.prepare(absence).all(), [[1], [2]]);
assert.deepEqual(db.prepare(countCoverage).all(), [[1], [2]]);
assert.deepEqual(db.prepare('SELECT Candidate.c FROM Candidate INNER JOIN Visit USING(c)').all(), []);
db.exec('INSERT INTO Required VALUES (1), (2); INSERT INTO Visit VALUES (1,1), (1,2), (2,1), (2,1), (2,3)');
assert.deepEqual(db.prepare(absence).all(), [[1]]);
assert.deepEqual(db.prepare(countCoverage).all(), [[1]]);
check(56, 'ABD');
db.close();

const probabilities = [2 * 2.5 - 4, 4 * 2.5 - 8].map(z => 1 / (1 + Math.exp(-z)));
assert.deepEqual(probabilities.map(p => p >= .8), [false, true]);
option(40, 'Classifier 1 negative and classifier 2 positive');
const waiting = Array.from({length: 100}, (_, i) => (1 / 3) ** (i + 1) + (2 / 3) ** (i + 1))
  .reduce((sum, probabilityUnfinished) => sum + probabilityUnfinished, 1);
check(41, Math.round(waiting * 10) / 10);
const args = new Set();
function visit(n) {
  if (args.has(n)) return;
  args.add(n);
  if (n > 1) { visit(Math.floor(n / 2)); visit(Math.floor(n / 2) - 1); }
}
visit(15);
option(42, args.size);
const subsets = items => items.reduce((sets, item) => [...sets, ...sets.map(set => [...set, item])], [[]]);
const dependencies = [['A','B'], ['B','A'], ['C','D'], ['D','C'], ['AC','E']];
const superkeys = subsets([...'ABCDE']).filter(columns => {
  const closure = new Set(columns);
  for (let pass = 0; pass < 5; pass++) {
    for (const [left, right] of dependencies) if ([...left].every(item => closure.has(item))) closure.add(right);
  }
  return closure.size === 5;
});
check(43, superkeys.filter(columns => !superkeys.some(other => other.length < columns.length &&
  other.every(column => columns.includes(column)))).length);
const groupSizes = [20, 30, 50];
const positivePercent = [10, 40, 70];
check(46, Math.min(...subsets([0, 1, 2]).map(predicted => groupSizes.reduce((cost, size, i) =>
  cost + size * (predicted.includes(i) ? 100 - positivePercent[i] : 2 * positivePercent[i]) / 100, 0))));
const edges = {s: [['a',2],['b',1],['t',7]], a: [['t',3]], b: [['a',1],['t',4]]};
const walk = node => node === 't' ? [0] : edges[node].flatMap(([child, cost]) => walk(child).map(rest => cost + rest));
const pathCosts = walk('s');
const best = Math.min(...pathCosts);
assert.equal(best, 5);
assert.equal(pathCosts.filter(cost => cost === best).length, 3);
option(48, 'Cost 5, three paths');
const points = [[0,0], [0,8], [6,0], [6,8]];
function sse(indices) {
  return [0,1].reduce((total, dim) => {
    const average = indices.reduce((sum, i) => sum + points[i][dim], 0) / indices.length;
    return total + indices.reduce((sum, i) => sum + (points[i][dim] - average) ** 2, 0);
  }, 0);
}
check(57, Math.min(...subsets([0,1,2,3]).filter(side => side.length && side.length !== 4)
  .map(side => sse(side) + sse([0,1,2,3].filter(i => !side.includes(i))))));
const table = Array(7).fill(null);
for (const item of [5,12,19,6]) {
  let index = item % 7;
  while (table[index] !== null) index = (index + 1) % 7;
  table[index] = item;
}
table[table.indexOf(12)] = 'deleted';
let inspections = 1;
while (table[(6 + inspections - 1) % 7] !== 6) inspections++;
check(58, inspections);
option(60, Math.ceil(600 / Math.floor(4000 / 160)) - Math.ceil(600 / Math.floor((4000 - 80) / 100)));
const quicksort = [0,0];
for (let n = 2; n <= 15; n++) {
  quicksort[n] = n - 1 + Math.min(...Array.from({length:n}, (_, i) => quicksort[i] + quicksort[n-i-1]));
}
check(65, quicksort[15]);

for (const variable of ['KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL', 'aleph_KV_REST_API_URL']) assert(!process.env[variable]);
process.env.ALEPH_DIAGNOSTIC_MEMORY = '1';
const {publicKey, privateKey} = generateKeyPairSync('ed25519');
const now = Date.parse('2026-12-17T15:00:00Z');
const learner = 'user-priyanka';
const paperId = 'gate-da-mock-03';
const adminToken = mintStudyAdminToken(privateKey, learner, now);
const request = input => mockReceiptAction({paperId, ...input}, now, publicKey);
const {url} = await request({action:'link', adminToken});
assert(url.startsWith('/mock-prep/mock-03/index.html'));
const token = url.split('#sync=')[1];
const attemptId = randomUUID();
const submission = {action:'submit', token, attemptId, started:now - 120000, finished:now - 60000, answers:fullAnswers};
assert.deepEqual(await request(submission), await request(submission));
const {receipts} = await request({action:'list', adminToken});
assert.equal(receipts.length, 1);
assert.equal(receipts[0].scoreThirds, 300);
assert.equal(receipts[0].answered, 65);
assert.equal((await timedMockCompletions(learner))[0].materialId, paperId + '-timed-sitting');
const {attempts} = await mockFeedbackAction({action:'study', paperId, token}, {now, publicKey});
assert.equal(attempts.length, 1);
assert.equal(attempts[0].rows.length, 65);
assert.deepEqual(attempts[0].rows.map(row => row.subject), tags.map(tag => tag.subject));
console.log('Mock 3 format, marking, shared receipts and preparedness verified. Recomputed ' + verified.size + ' keys.');
