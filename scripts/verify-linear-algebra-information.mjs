import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {lessons, minutes} from '../linear-algebra-review/information/course.mjs';
import {practiceFor, topics} from '../linear-algebra-review/information/bank.mjs';
import {isCorrect, numberFrom} from '../linear-algebra-review/information/question.mjs';

const directory = new URL('../linear-algebra-review/information/', import.meta.url);
const grades = new Set(['MCQ','MSQ','NAT']);
function validate(q) {
  assert(q.skill && q.prompt && q.why, q.id);
  assert(grades.has(q.type));
  if (q.type === 'NAT') {
    assert(Number.isFinite(q.answer));
    assert(isCorrect(q, String(q.answer)));
    assert(!isCorrect(q, String(q.answer+1)));
    assert(!isCorrect(q, ''));
  } else {
    assert.equal(q.options.length,4);
    assert.equal(new Set(q.options).size,4,q.prompt);
    assert.match(q.answer,q.type==='MCQ'?/^[A-D]$/:/^[A-D]{2,4}$/);
    assert.equal([...new Set(q.answer)].sort().join(''),q.answer);
    assert(isCorrect(q,[...q.answer].reverse()));
    assert(!isCorrect(q,[...q.answer].slice(1)));
  }
}

assert.equal(lessons.length,15);
assert.equal(minutes,90);
assert.equal(lessons[0].date,'2026-12-21');
assert.equal(lessons.at(-1).date,'2027-01-04');
const allPractice = new Set();
for(const [index,lesson] of lessons.entries()) {
  assert.equal(lesson.day,index+1);
  const {current,review}=practiceFor(lesson.day);
  assert.equal(current.length,10);
  assert.equal(review.length,10);
  assert.equal(new Set(current.map(q=>q.prompt)).size,10);
  assert.equal(new Set(review.map(q=>q.prompt)).size,10);
  assert.deepEqual([...new Set(review.flatMap(q=>q.covers))].sort((a,b)=>a-b),
    Array.from({length:index},(_,i)=>i+1));
  assert.deepEqual(new Set(current.map(q=>q.type)),grades);
  assert.equal(lesson.sections.length,3);
  assert(lesson.visual && lesson.reflection && lesson.worked);
  const html = await readFile(new URL(lesson.href.split('/').at(-1),directory),'utf8');
  assert(html.includes(lesson.pdf) && html.indexOf('id="pdf"')<html.indexOf('id="review-questions"'));
  const pdf = await readFile(new URL(lesson.pdf,directory),'latin1');
  assert(pdf.startsWith('%PDF'));
  assert.equal([...pdf.matchAll(/\/Type\s*\/Page\b/g)].length,2);
  for(const q of [...current,...review]) {
    const signature = JSON.stringify([q.prompt,q.options]);
    assert(!allPractice.has(signature),'Repeated question: '+q.prompt);
    allPractice.add(signature);
    validate(q);
  }
}
assert.equal(allPractice.size,300);
for(const topic of topics) for(let k=2;k<=8;k++) topic(k).forEach(validate);
assert.equal(numberFrom('2 / 3'),2/3);
assert.equal(numberFrom('-1/2'),-.5);
assert.equal(numberFrom('2e-3'),.002);
assert(!Number.isFinite(numberFrom('')) && !Number.isFinite(numberFrom('2//4')) && !Number.isFinite(numberFrom('1/0')));
console.log('Verified 15 two-page PDFs, 300 practice placements, full cumulative day coverage, all parameter versions, and numeric/choice scoring.');
