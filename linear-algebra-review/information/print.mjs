import {sources} from './course.mjs';
import {drawDiagram} from './diagram.mjs';

export function conceptPacket(root, lesson) {
  function node(tag, content, className) {
    const element = document.createElement(tag);
    if (typeof content==='string') element.textContent = content;
    if (className) element.className = className;
    return element;
  }
  function part(title,text) {
    const section = node('section',undefined,'print-section');
    section.append(node('h2',title),node('p',text));
    return section;
  }
  const nav = 'Linear Algebra · Day ' + lesson.day + ' of 15';
  const first = node('article',undefined,'print-page');
  const head = node('header');
  head.append(node('p',nav,'meta'),node('h1',lesson.title),node('p',lesson.focus,'meta'));
  const figure = node('figure');
  const canvas = node('canvas');
  canvas.width=720;
  canvas.height=270;
  const caption = drawDiagram(canvas,lesson.visual);
  figure.append(canvas,node('figcaption',caption));
  const worked=part('Work through the first case',lesson.worked);
  worked.classList.add('note');
  first.append(head,part('Predict before reading on',lesson.opener),worked,figure,part(...lesson.sections[0]));
  const second = node('article',undefined,'print-page');
  second.append(node('p',nav,'meta'),part(...lesson.sections[1]),part(...lesson.sections[2]),
    part('Where the idea shows up',lesson.app),part('Before you start the problems',lesson.cue),
    part('Explain it in one or two sentences',lesson.reflection));
  const footer = node('footer',undefined,'print-footer');
  const courseLink = node('a','Open the 20 practice questions on Aleph');
  courseLink.href='https://aleph-alpha.io'+lesson.href;
  const syllabus = node('a','GATE DA syllabus');
  syllabus.href=sources.syllabus;
  const paper = node('a','GATE DA ' + lesson.anchor + ' paper');
  paper.href=sources.papers[lesson.anchor];
  footer.append(courseLink,node('p','Matrices written [a,b;c,d] have rows (a,b) and (c,d).'));
  const refs = node('p');
  refs.append(syllabus,document.createTextNode(' · '),paper);
  footer.append(refs);
  second.append(footer);
  root.replaceChildren(first,second);
}
