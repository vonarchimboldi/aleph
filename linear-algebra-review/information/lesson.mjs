import {lessons} from './course.mjs';
import {practiceFor} from './bank.mjs';
import {isCorrect, numberFrom} from './question.mjs';

const root = document.getElementById('lesson');
const day = Number(location.pathname.match(/day-(\d+)\.html$/)?.[1]);
const lesson = lessons[day-1];
const storageKey = 'aleph:linear-algebra-information:v1:day-'+day;
const sections = practiceFor(day);
const items = [...sections.review,...sections.current];
const meta = document.getElementById('practice-progress');
const notice = document.getElementById('storage-notice');
const reflection = document.getElementById('reflection');
let state = {opened:false, answers:{}, reflection:''};

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.answers && typeof saved.answers==='object') state={...state,...saved};
} catch {
  notice.textContent='Progress from this browser could not be loaded.';
}
function save() {
  try { localStorage.setItem(storageKey,JSON.stringify(state)); }
  catch { notice.textContent='Browser storage is unavailable. Download your notes before closing this tab.'; }
}
function node(tag, text, className) {
  const element=document.createElement(tag);
  if (text!==undefined) element.textContent=text;
  if (className) element.className=className;
  return element;
}
function feedback(item, attempt) {
  const correct=isCorrect(item,attempt.response);
  const result=node('div',undefined,correct?'result':'result retry');
  result.setAttribute('role','status');
  result.append(node('strong',correct?'Correct':'Check this step'),
    node('p','Answer '+item.answer+'. '+item.why));
  if (item.covers.length) result.append(node('p','Topics from '+item.covers.map(i=>'Day '+i).join(' and ')+'.','subtle'));
  return result;
}
function refreshProgress() {
  meta.textContent = ['review','topic'].map((prefix,index) => {
    const section = items.filter(item=>item.id.startsWith(prefix+'-'));
    const attempts = section.filter(item=>state.answers[item.id]);
    const correct = attempts.filter(item=>isCorrect(item,state.answers[item.id].response)).length;
    return (index===0?'Review':'Today’s topic')+' '+attempts.length+'/10 answered, '+correct+' correct';
  }).join(' · ');
}

function questionCard(item,index) {
  const article=node('article',undefined,'question');
  const form=node('form');
  const mode=item.type==='MSQ'?'Choose every true option':item.type==='MCQ'?'Choose one answer':'Enter a number or fraction';
  const fieldset=node('fieldset');
  fieldset.append(node('legend',item.type+' · '+mode));
  article.append(node('h3',(index+1)+'. '+item.prompt));
  const previous=state.answers[item.id];
  if (item.type==='NAT') {
    const label=node('label','Numerical answer ');
    const input=node('input');
    input.name='response';
    input.type='text';
    input.required=true;
    input.maxLength=32;
    input.value=previous?.response??'';
    label.append(input);
    fieldset.append(label);
  } else {
    item.options.forEach((option,i) => {
      const name='ABCD'[i];
      const input=node('input');
      input.type=item.type==='MCQ'?'radio':'checkbox';
      input.name='response';
      input.value=name;
      input.required=item.type==='MCQ'&&i===0;
      input.checked=previous?.response?.includes(name)??false;
      const label=node('label',name+'. '+option,'choice');
      label.prepend(input);
      fieldset.append(label);
    });
  }
  const noteLabel=node('label',item.type==='MSQ'?'Why did you keep or eliminate each option? (Optional note)':'What was your first step? (Optional note)');
  const note=node('textarea');
  note.name='note';
  note.rows=2;
  note.maxLength=900;
  note.value=previous?.note??'';
  noteLabel.append(note);
  const helpLabel=node('label','I used notes or help for this question.','choice');
  const help=node('input');
  help.name='help';
  help.type='checkbox';
  help.checked=Boolean(previous?.help);
  helpLabel.prepend(help);
  const button=node('button','Check my answer');
  const error=node('p',undefined,'subtle');
  error.setAttribute('role','status');

  function renderAttempt(attempt) {
    fieldset.disabled=true;
    note.readOnly=true;
    help.disabled=true;
    button.hidden=true;
    article.append(feedback(item,attempt));
  }
  form.append(fieldset,noteLabel,helpLabel,button,error);
  article.append(form);
  if (previous) renderAttempt(previous);
  form.addEventListener('submit',event=> {
    event.preventDefault();
    if (state.answers[item.id]) return;
    const data=new FormData(form);
    const response=item.type==='NAT'?String(data.get('response')).trim():data.getAll('response');
    if (item.type==='NAT' && !Number.isFinite(numberFrom(response))) {
      error.textContent='Enter a number such as 0.5 or 1/2.';
      return;
    }
    if (item.type!=='NAT' && !response.length) {
      error.textContent='Select at least one option.';
      return;
    }
    const attempt={response,note:note.value.trim(),help:help.checked};
    state.answers[item.id]=attempt;
    save();
    error.textContent='';
    renderAttempt(attempt);
    refreshProgress();
  });
  return article;
}

const pdf = document.getElementById('pdf');
pdf.href=lesson.pdf;
document.getElementById('title').textContent=lesson.title;
document.getElementById('focus').textContent=lesson.focus;
document.getElementById('meta').textContent='Day '+day+' of 15 · '+
  new Intl.DateTimeFormat('en',{month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(lesson.date))+' · 90 minutes';
document.getElementById('reflection-prompt').textContent=lesson.reflection;
document.title='Linear Algebra · Day '+day+' · Aleph';

const adjacent=lessons[day];
if (adjacent) {
  const next=document.getElementById('next');
  next.href=adjacent.href;
  next.hidden=false;
}
if(day===1) document.getElementById('review-intro').textContent='Try these prerequisites without notes. In [a,b;c,d], the rows are (a,b) and (c,d).';
const open=document.getElementById('open-practice');
for(const [id,questions] of [['review-questions', sections.review],['topic-questions', sections.current]]) {
  document.getElementById(id).append(...questions.map(questionCard));
}
open.addEventListener('click',() => {
  state.opened=true;
  save();
  root.hidden=false;
  open.hidden=true;
  document.getElementById('practice-title').focus();
});
if(state.opened) {
  root.hidden=false;
  open.hidden=true;
}
reflection.value=state.reflection;
reflection.addEventListener('input',() => {state.reflection=reflection.value; save();});
document.getElementById('download-notes').addEventListener('click',()=>{
  const attempts=items.filter(item=>state.answers[item.id]);
  const report=['Linear Algebra · Day '+day+' · '+lesson.title,meta.textContent,''];
  for(const item of attempts) {
    const a=state.answers[item.id];
    const label=item.id.replace('review-','Review ').replace('topic-','Topic ');
    report.push(label+' · '+item.skill+' · '+(isCorrect(item,a.response)?'Correct':'Needs review')+
      (a.help?' · Used help':' · No help reported'), 'Response '+String(a.response));
    if(a.note) report.push('First step '+a.note);
  }
  report.push('', 'Reflection', state.reflection);
  const url=URL.createObjectURL(new Blob([report.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}));
  const link=node('a');
  link.href=url;
  link.download='linear-algebra-day-'+day+'-notes.txt';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
refreshProgress();
