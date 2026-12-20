import {lessons} from './course.mjs';
const list = document.getElementById('days');
for(const lesson of lessons) {
  const item = document.createElement('li');
  const date = document.createElement('p');
  date.className = 'meta';
  date.textContent = 'Day ' + lesson.day + ' · ' +
    new Intl.DateTimeFormat('en', {month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(lesson.date));
  const link = document.createElement('a');
  link.href = lesson.href;
  link.textContent = lesson.title;
  item.append(date,link);
  list.append(item);
}
