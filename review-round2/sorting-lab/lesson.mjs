import {lessons,tests,aliases,insertion,merge,wordsOfCost,bottomUp,buildOrder} from './steps.mjs';

const $=id=>document.getElementById(id);
const storeKey='aleph:control-flow:1';
const days=[1,2];
const transferTime=d=>d===1?8:12;
const root=$('view');
let book={};
try {book=JSON.parse(localStorage.getItem(storeKey))||{}}catch{}
function save(){
  try{localStorage.setItem(storeKey,JSON.stringify(book))}
  catch{$('store').textContent='Storage unavailable. Download your report before you leave.'}
}
function el(tag,text,cls){
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  if(cls)node.className=cls;
  return node;
}
const p=(v,cls)=>el('p',v,cls);
function button(text,fn,secondary=false){
  const b=el('button',text,secondary?'subtle':'');
  b.type='button';
  b.onclick=fn;
  return b;
}
function action(text,go){
  const a=el('a',text,'link');
  a.href='#'+go;
  return a;
}
function block(...children){
  const section=el('section');
  section.append(...children);
  return section;
}
function pick(title,values,initial){
  const label=el('label',title+' ');
  const select=el('select');
  for(const [val,txt] of values)select.add(new Option(txt,val));
  if(initial!=null)select.value=initial;
  label.append(select);
  return {label,select};
}
function notes(label,initial,change){
  const node=el('label',label),area=el('textarea');
  area.rows=2;
  area.value=initial??'';
  area.oninput=()=>change(area.value);
  node.append(area);
  return node;
}
const units=Object.fromEntries(lessons.map(t=>[t.id,t]));
const onDay=d=>lessons.filter(t=>t.day===d);
const reasonOptions=['Still unclear','Topic I have not studied','Wrong rule or reasoning','Execution or arithmetic','Time or attempt choice'];
let current,day,clock;
const stamp=()=>new Date().toISOString();
function memory(t){
  return book[t.id]??={position:0,reached:0,answers:{},notes:{}};
}
function pretty(q,val) {
  if(!q.options)return String(val);
  if(q.key.length>1)return val.split('').map(c=>c+' · '+q.options[c.charCodeAt(0)-65]).join('; ');
  return q.options[Number(val)];
}
function answerBox(q,prior=''){
  const section=el('fieldset');
  section.append(el('legend',q.prompt,'question'));
  const multi=q.options&&q.key.length>1;
  if(q.options) {
    q.options.forEach((text,i)=>{
      const input=el('input');
      input.type=multi?'checkbox':'radio';
      input.name='choice';
      input.value=multi?'ABCD'[i]:String(i);
      input.checked=multi?prior.includes(input.value):prior===input.value;
      const label=el('label',undefined,'option');
      label.append(input,el('span',(multi?input.value+'. ':'')+text));
      section.append(label);
    });
  } else {
    const input=el('input');
    input.type='number';input.required=true;input.step=1;
    input.value=prior;
    input.setAttribute('aria-label','Integer prediction');
    section.append(input);
  }
  function read(){
    const number=section.querySelector('input[type=number]');
    if(number)return number.value!==''?String(Number(number.value)):'';
    return [...section.querySelectorAll('input:checked')].map(x=>x.value).join('');
  }
  return {section,read};
}
const codeList=trace=>trace.code.map((v,i)=>[String(i+1),v]).filter(([,v])=>v.trim());
function prompt(parent,q,callback,trace=null){
  const started=Date.now();
  const form=el('form');
  const box=answerBox(q);
  let line;
  if(trace){
    const pickLine=pick('Next line to execute',[['','Select a line'],...codeList(trace).map(([i,v])=>[i,i+' · '+v.trim()])]);
    line=pickLine.select;
    line.required=true;
    form.append(pickLine.label);
  }
  form.append(box.section);
  const sure=pick('Confidence',[['','Choose one'],['certain','Certain'],['unsure','Unsure'],['guess','Guessing']]);
  sure.select.required=true;
  const written=notes(trace?'What rule are you using?':'Where did you start? Reconstruct your original reasoning or mark what you cannot recall.','',()=>{});
  written.querySelector('textarea').required=true;
  const submit=el('button',trace?'Check and execute':'Save my reconstruction');
  const msg=p('','quiet');
  msg.setAttribute('role','alert');
  form.append(sure.label,written,submit,msg);
  form.onsubmit=e=>{
    e.preventDefault();
    const value=box.read(),why=written.querySelector('textarea').value.trim();
    if(value===''||!why){msg.textContent='Make a prediction and add one line of reasoning.';return}
    callback({value,why,sure:sure.select.value,line:line?Number(line.value):null,
      right:value===q.key,at:stamp(),seconds:Math.round((Date.now()-started)/1000)});
  };
  parent.append(form);
}
function codePane(trace,line){
  const pane=el('div',undefined,'tracecode');
  trace.code.forEach((src,i)=>{
    const row=el('div',undefined,'line'+(i+1===line?' active':''));
    row.append(el('span',String(i+1)),document.createTextNode(src||' '));
    if(i+1===line)row.setAttribute('aria-current','step');
    pane.append(row);
  });
  return pane;
}
function statePane(row,prior){
  const parent=el('div');
  const metrics=el('div',undefined,'bundle');
  row.cards.forEach(([name,v],j)=>{
    const changed=prior&&String(prior.cards[j]?.[1])!==String(v);
    const chip=el('span',undefined,'counter'+(changed?' changed':''));
    chip.append(el('small',name),el('b',String(v)));
    metrics.append(chip);
  });
  parent.append(metrics);
  row.groups.forEach(([name,items],j)=>{
    const strip=el('div',undefined,'bundle');
    if(!items.length)strip.append(el('span','Empty','quiet'));
    items.forEach((v,k)=>{
      const changed=prior&&prior.groups[j]?.[0]===name&&prior.groups[j][1][k]!==v;
      strip.append(el('span',String(v),'values'+(changed?' changed':'')));
    });
    parent.append(el('h3',name),strip);
  });
  return parent;
}
const stateText=r=>[...r.cards.map(([name,v])=>name+' = '+v),...r.groups.map(([name,vals])=>name+': '+(vals.join(' | ')||'empty'))].join('\n');
function discrepancy(trace,i,a){
  const event=trace.rows[i];
  const next=event.line;
  const q=event.ask;
  const article=el('article');
  const feedback=a.line===next&&a.right;
  article.append(el('b',q.skill+' · '+(feedback?'Matched':a.line!==next?'Next line differed':'State differed')),
     p('Your prediction: line '+a.line+' · '+pretty(q,a.value)+' ('+a.sure+').'),
     p('Your rule: '+a.why),
     p('Actual: line '+next+' · '+pretty(q,q.key)+'. '+q.reason,feedback?'good':'alert'));
  return article;
}

function reconstruct(t,s,trace){
  const panel=block(el('h2',t.title),p('Mock '+t.mock+' · Q'+t.number+' · About '+t.minutes+' min','quiet'),p(t.task));
  if(!s.start){
    panel.append(p('Try the original on paper first. Record the answer you now expect and how you reached it. A guess is fine if you mark it as one.','note'));
    if(['calls','alias'].includes(t.id))panel.append(codePane(trace,0));
    prompt(panel,t.checkpoint,entry=>{s.start=entry;save();render();root.children[1]?.scrollIntoView({block:"start"})});
  }else{
    const saved=el('details');
    saved.append(el('summary','My reconstruction'),p(pretty(t.checkpoint,s.start.value)+' · '+s.start.why));
    panel.append(saved);
  }
  if(s.start)panel.append(p(t.visual,'quiet'));
  return panel;
}

function traceView(t,s,trace) {
  const parent=block();
  const {rows}=trace;
  const position=s.position;
  const row=rows[position],next=rows[position+1];
  const pause=next?.ask&&!s.answers[position+1];
  function go(i) {
    s.position=i;
    s.reached=Math.max(i,s.reached);
    save();
    render();
    if(i+1===rows.length)root.children[2]?.scrollIntoView({block:'start'});
    else if(root.children[1]?.getBoundingClientRect().top<0||root.children[1]?.getBoundingClientRect().top>innerHeight*.35)root.children[1]?.scrollIntoView({block:'start'});
  }
  const previous=button('Back',()=>go(position-1),true);
  const step=button('One step',()=>go(position+1));
  const jump=button('Run to next prediction',()=>{
    let i=position+1;
    while(i<rows.length-1 && (!rows[i+1].ask||s.answers[i+1]))i++;
    go(i);
  },true);
  const restart=button('Replay',()=>go(0),true);
  previous.disabled=restart.disabled=!position;
  step.disabled=jump.disabled=!next||!!pause;
  const tools=el('div',undefined,'tools');
  tools.append(previous,step,jump,restart);
  if(position<s.reached)tools.append(button('Return to furthest step',()=>go(s.reached),true));
  const columns=el('div',undefined,'columns');
  const left=el('div'),right=el('div');
  left.append(el('h3','Program · '+(row.line?'last executed line '+row.line:'before execution')),codePane(trace,row.line),
    p('Line numbers track the last action. A call pauses its caller. Its assignment finishes when control returns.','quiet'));
  if(t.id==='tree'||t.id==='merge')left.append(p('Runs use distinct keys. The lists are shown from front to back. Copying the tail costs zero key comparisons.','quiet'));
  if(t.id==='insert')left.append(p('The saved key lives outside the array during shifts. The array itself may briefly hold two copies of one value.','quiet'));
  right.append(el('h3',position?'After step '+position:'Initial state'),statePane(row,rows[position-1]));
  columns.append(left,right);
  const why=p(row.why,'note');
  why.setAttribute('role','status');
  const progress=trace.rows.filter((r,n)=>n>position&&r.ask&&!s.answers[n]).length;
  parent.append(p('Step '+position+' of '+(rows.length-1)+' · '+progress+' predictions ahead. Use One step for each action or Run to next prediction to stop just before a decision.','quiet'),tools,columns,why);
  if(t.id==='alias' && position) {
    const probe=el('details');
    probe.append(el('summary','Which objects do these names refer to?'),
      p('All a names refer to list L. B is the separate outer list built at the base. Within B, the arrows show the original list or the numbered copies. The same contents can belong to different objects.'));
    parent.append(probe);
  }
  const answered=s.answers[position];
  if(answered)parent.append(discrepancy(trace,position,answered));
  if(pause){
    const area=el('div',undefined,'pause');
    area.append(el('h3','Before advancing'),p('Predict the next action using the state above. Include the next line number and the result after that line.','quiet'));
    prompt(area,next.ask,record=>{
      const idx=position+1;
      if(s.answers[idx])return;
      s.answers[idx]=record;
      go(idx);
    },trace);
    parent.append(area);
  }
  if(position===rows.length-1)parent.append(p('End of the trace. Compare your first prediction with the result below.','good'));
  return parent;
}

function compareCases(t,s){
  const panel=el('div');
  panel.append(el('h3','Change one condition'),p(t.contrast));
  const prediction=notes('Your prediction before changing anything',s.variant,v=>{s.variant=v;save()});
  const area=el('div');
  const show=button('Test my prediction',()=>{
    if(!prediction.querySelector('textarea').value.trim()){prediction.querySelector('textarea').focus();return}
    s.tested=true;save();render();
  });
  panel.append(prediction);
  if(!s.tested){panel.append(show);return panel}
  if(t.id==='calls'){
    const counter=n=>n<=2?1:1+counter(n-1)+counter(n-3);
    area.append(p('F(2) now stops immediately. The totals for arguments 2 through 6 become '+[2,3,4,5,6].map(counter).join(', ')+'. Rebuild the tree from the changed base rule.','note'));
  }
  if(t.id==='alias'||t.id==='insert'||t.id==='merge'){
    const alt=t.id==='alias'?aliases(3,true):t.id==='insert'?insertion([4,5,1,2,3]):merge([3,6,7],[1,2,4,5]);
    const message=t.id==='alias'?'The base stores a slice now. Slot 0 keeps [3, 2, 1]. The last slice is unchanged.':
      t.id==='insert'?'The four pass costs are '+alt.passes.join(', ')+'. Inserting 1 hits the boundary. Inserting 2 meets a smaller predecessor.':
      'The other run now empties. Its final three letters are RLL. The last two Ls are free copies.';
    area.append(p(message,'note'));
    let k=0;
    const controls=el('div',undefined,'tools');
    const screen=el('div');
    const move=(j)=>{
      k=j;
      const row=alt.rows[k];
      screen.replaceChildren(p('Step '+k+' · '+(k?'Line '+row.line:'Before execution')),statePane(row,alt.rows[k-1]),p(row.why));
      back.disabled=!k;
      forward.disabled=k===alt.rows.length-1;
    };
    const back=button('Previous',()=>move(k-1),true),forward=button('Step variant',()=>move(k+1));
    controls.append(back,forward,button('Show end',()=>move(alt.rows.length-1),true));
    area.append(codePane(alt,0),controls,screen);move(0);
  }
  if(t.id==='merge'){
    area.append(el('h3','Count outcomes, not lines'),p('Enumerate the words. The last compared item empties one run. The remaining letters cost zero.'));
    for(const cost of [3,4,5,6]){
      const words=wordsOfCost(3,4,cost);
      const detail=el('details');
      detail.append(el('summary',cost+' comparisons · '+words.length+' words'));
      const group=el('div',undefined,'bundle');
      for(const w of words)group.append(el('span',w.slice(0,cost)+' | '+w.slice(cost),'values'));
      detail.append(group);
      area.append(detail);
    }
  }
  if(t.id==='tree'){
    const bits=s.bits??=Array(7).fill(false);
    const board=el('article');
    const labels=['All eight','First four','Last four','Pair 1','Pair 2','Pair 3','Pair 4'];
    function draw(focus){
      const input=buildOrder(bits);
      const trace=bottomUp(input);
      board.replaceChildren(el('h3','Build an input from its seven decisions'),
        p('At each split, click the side that should receive the smaller half of that block’s ranks. The leaf row is the original input.'));
      for(const [start,end] of [[0,1],[1,3],[3,7]]){
        const row=el('div',undefined,'chart');
        for(let i=start;i<end;i++){
          const control=button(labels[i]+' · '+(bits[i]?'Right':'Left'),()=>{bits[i]=!bits[i];save();draw(i)});
          control.dataset.node=i;
          control.setAttribute('aria-pressed',String(bits[i]));
          row.append(control);
        }
        board.append(row);
      }
      const leaves=el('div',undefined,'chart');
      for(const x of input)leaves.append(el('span',x,'leaf'));
      board.append(leaves,p('Input '+pairText(input)+' · '+trace.history.length+' merges · '+trace.loss+' comparisons','note'),
        p('Challenge: make a minimum-cost input whose first key is 8. Which three decisions fix the path to that slot?'));
      if(focus!==undefined)board.querySelector('[data-node="'+focus+'"]').focus();
    }
    draw();
    area.append(board);
  }
  panel.append(area);
  return panel;
}
const pairText=row=>'['+row.join(', ')+']';
function debrief(t,s,trace){
  const panel=block(el('h2','Review the first difference'));
  const q=t.checkpoint;
  const wrong=Object.entries(s.answers).find(([i,a])=>!a.right||a.line!==trace.rows[i].line);
  const menu=el('div',undefined,'tools');
  if(wrong){
    const i=Number(wrong[0]);
    panel.append(p('First difference · '+trace.rows[i].ask.skill+' · transition '+i,'alert'),discrepancy(trace,i,wrong[1]));
    menu.append(button('Inspect state before this step',()=>{s.position=i-1;save();render()},true));
  } else panel.append(p('All sampled decisions matched. If your original answer differed, check whether you counted the object the question requested.','good'));
  panel.append(menu,p('Reconstruction: '+pretty(q,s.start.value)+' · '+(s.start.right?'matched':'differed')),
     p('Worked answer: '+pretty(q,q.key)+'. '+q.reason,'note'));
  const cause=pick('What best explains the difference?',reasonOptions.map(x=>[x,x]),s.cause);
  cause.select.onchange=()=>{s.cause=cause.select.value;save()};
  panel.append(cause.label,notes('Which first step would you change? What evidence would change your mind?',s.takeaway,v=>{s.takeaway=v;save()}),
    compareCases(t,s));
  const topics=onDay(t.day);
  const next=topics[topics.indexOf(t)+1]?.id||'test'+t.day;
  panel.append(action(next.startsWith('test')?'Continue to the timed check':'Continue to '+units[next].title,next));
  return panel;
}

function retest(){
  const qs=tests[day],limit=transferTime(day);
  const s=book['test'+day]??={entries:[],drafts:{}};
  const panel=block(el('h2','Independent check'),p(limit+' minutes · '+qs.length+' new questions · Whole numbers only. Write your deciding step. Each answer locks when you advance. No hints or results until the set ends.'));
  if(!s.start) {
    panel.append(p('Take a clean sheet and close your notes. The clock keeps running while you are away. This check preserves your first run.','note'),
      button('Start '+limit+' minutes',()=>{s.start=Date.now();s.entered=s.start;save();render()}));
    return panel;
  }
  const deadline=s.start+limit*60000;
  function stop(){
    s.finish=Math.min(Date.now(),deadline);save();render();
  }
  if(s.finish){
    const correct=qs.filter((q,i)=>s.entries[i]?.value===q.key).length;
    panel.append(p(correct+' / '+qs.length+' correct without stepper help · '+Math.round((s.finish-s.start)/1000)+' seconds.'));
    qs.forEach((q,i)=>{
      const entry=s.entries[i];
      const card=el('article');
      card.append(el('b','Item '+(i+1)+' · '+q.skill),p(q.prompt,'question'),
        p('Your answer: '+(entry?.value||'blank')+' · '+(entry?.why||'No reasoning recorded.')),
        p('Check: '+q.key+'. '+q.reason,entry?.value===q.key?'good':'alert'));
      panel.append(card);
    });
    panel.append(action('Review the trace report','report'+day));
    return panel;
  }
  const timer=el('div',undefined,'clock');
  function tick(){
    const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
    timer.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    if(left===0)stop();
  }
  const n=s.entries.length;
  const question=qs[n];
  const draft=s.drafts[n]??={};
  const box=answerBox(question,draft.value);
  box.section.oninput=()=>{draft.value=box.read();save()};
  const write=notes('Write the first line of your solution.',draft.why,v=>{draft.why=v;save()});
  function advance(blank){
    if(Date.now()>=deadline){stop();return}
    const value=blank?'':box.read();
    if(!blank&&(value===''||!draft.why?.trim())){
      error.textContent='Write a prediction and a first step, or skip this item.';return;
    }
    const now=Date.now();
    s.entries.push({value,why:draft.why,seconds:Math.round((now-s.entered)/1000)});
    s.entered=now;
    save();
    if(n+1===qs.length)stop();else render();
  }
  const error=p('','alert');error.setAttribute('role','alert');
  const tools=el('div',undefined,'tools');
  tools.append(button(n===qs.length-1?'Submit check':'Lock and continue',()=>advance(false)),button('Skip this one',()=>advance(true),true));
  panel.append(timer,p('Question '+(n+1)+' of '+qs.length,'quiet'),box.section,write,error,tools);
  clock=setInterval(tick,500);
  tick();
  return panel;
}
function describe(t){
  const s=memory(t);
  const trace=t.make();
  const rows=Object.entries(s.answers);
  const misses=rows.filter(([i,a])=>!a.right||a.line!==trace.rows[i].line);
  const first=misses[0];
  return {s,trace,rows,first};
}
function report(){
  const panel=block(el('h2','Review the first attempts'),p('A step can go wrong because of the next line, the value it produces, or the quantity being counted. Ask for a second example before naming a gap.'));
  panel.append(p('For the mentor: cover the feedback. Ask her to name the next line and point to the exact value that decides it. Change one input. If the same rule fails again, teach just that rule. A correct fresh trace with a wrong total calls for a counting check.','note'));
  for(const t of onDay(day)){
    const {s,trace,rows,first}=describe(t);
    const card=el('article');
    card.append(el('b',t.title+' · '+rows.length+' of '+trace.rows.filter(r=>r.ask).length+' predictions recorded.'));
    if(s.start)card.append(p('Initial answer: '+pretty(t.checkpoint,s.start.value)+' · '+s.start.why));
    if(first){
      const [i,a]=first;
      card.append(p('First difference: step '+i+' · '+trace.rows[i].ask.skill,'alert'),
        el('pre',stateText(trace.rows[i-1])),discrepancy(trace,i,a));
    }else if(rows.length)card.append(p('Predictions so far match. Check transfer on a new input.'));
    card.append(p('Self-review: '+(s.cause||'Still unclear')+'. '+(s.takeaway||'')),action('Return to this trace',t.id));
    panel.append(card);
  }
  const test=book['test'+day];
  if(test?.finish)panel.append(p('Independent check: '+tests[day].filter((q,i)=>test.entries[i]?.value===q.key).length+' / '+tests[day].length));
  else panel.append(p('The independent check is pending.'));
  panel.append(button('Download trace report',download));
  if(day===1)panel.append(action('Open day 2','merge'));
  return panel;
}
function download(){
  const lines=['GATE DA · Trace the program','The first difference is a review point. Only learner-confirmed causes are labelled. Time includes interruptions.'];
  for(const t of lessons){
    const {s,trace,rows,first}=describe(t);
    if(!s.start)continue;
    lines.push('','DAY '+t.day+' · Mock '+t.mock+' Q'+t.number+' · '+t.title,
      'Reconstruction: '+pretty(t.checkpoint,s.start.value)+' · '+s.start.sure+' · '+s.start.why,
      'Question: '+t.checkpoint.prompt,'Reconstruction answer check: '+(s.start.right?'matched':'revisit'),
      'First divergence: '+(first?trace.rows[first[0]].ask.skill+' at step '+first[0]:'none observed'),
      'Self-report: '+(s.cause||'Still unclear')+' · '+(s.takeaway||''),'Changed input: '+(s.variant||''));
    lines.push('Program as shown:',...trace.code.map((v,i)=>(i+1)+'. '+v));
    for(const [i,a] of rows){
      const r=trace.rows[i];
      lines.push('','Step '+i+' · '+r.ask.skill+' · '+a.seconds+'s · '+a.sure,
        'Before: '+stateText(trace.rows[i-1]),'Predict: '+r.ask.prompt,
        'Line '+a.line+' · '+pretty(r.ask,a.value)+' · '+a.why,
        'First check: '+(a.line!==r.line?'control flow':a.right?'matched':'state or count'),
        'Actual: line '+r.line+' · '+pretty(r.ask,r.ask.key)+' · '+r.why,'After: '+stateText(r));
    }
  }
  for(const d of days){
    const run=book['test'+d];
    if(!run?.finish)continue;
    lines.push('','Day '+d+' · Fresh timed check');
    tests[d].forEach((q,i)=>{
      const a=run.entries[i];
      lines.push('Item: '+q.prompt,(i+1)+'. '+q.skill+' · '+(a?.value||'blank')+' · '+(q.key===a?.value?'matched':'revisit')+
        ' · '+(a?.seconds??'—')+'s · '+(a?.why||''));
    });
  }
  const href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
  const link=el('a');link.href=href;link.download='control-flow-report.txt';link.click();
  setTimeout(()=>URL.revokeObjectURL(href),2000);
}

function render(){
  clearInterval(clock);
  const chosen=location.hash.slice(1);
  current=Object.hasOwn(units,chosen)||/^(test|report)[12]$/.test(chosen)?chosen:
    new URLSearchParams(location.search).get('day')==='2'?'merge':'calls';
  day=units[current]?.day||Number(current.at(-1));
  $('days').replaceChildren();
  $('tabs').replaceChildren();
  function add(where,to,title,active){
    const a=action(title,to);
    if(active)a.setAttribute('aria-current','page');
    $(where).append(a);
  }
  days.forEach(d=>add('days',d===1?'calls':'merge',d===1?'Day 1 · Recursion and insertion':'Day 2 · Merge and merge sort',d===day));
  $('schedule').textContent=day===1?
    'Day 1 · 50 minutes. Spend 9 minutes counting calls, 16 on Python list references and 15 on insertion sort. Take the eight-minute check and use two minutes to write the first mismatch.':
    'Day 2 · 45 minutes. Spend 12 minutes on a single merge and 16 on the full tree. Allow 12 minutes for the fresh mixed check and five to review the first mismatch.';
  // A reload after a deadline must show the saved result on that same render.
  for(const d of days){
    const run=book['test'+d];
    if(run?.start&&!run.finish&&Date.now()>=run.start+transferTime(d)*60000){
      run.finish=run.start+transferTime(d)*60000;
      save();
    }
  }
  const running=days.find(d=>book['test'+d]?.start&&!book['test'+d].finish);
  if(running){day=running;current='test'+day;$('schedule').textContent='Finish the active check before returning to your traces.';}
  $('tabs').hidden=$('days').hidden=Boolean(running);
  const links=$('practice-links');
  links.hidden=Boolean(running);
  const sort={insert:'insertion',tree:'bottom',merge:'bottom'}[current] || (day===2?'bottom':'insertion');
  const debug=el('a','Sorting debugger · check your own trace');
  debug.href='./debugger.html?sort='+sort;
  const review=el('a','Open Mock 6 remedial practice');
  review.href='/mock-prep/targeted-repair.html?paper=gate-da-mock-06';
  links.replaceChildren(debug,' · ',review);
  if(day===2) links.append(el('span',' During the five-minute review, check the first merge that differed on paper. Mark the two heads, the output so far and the cumulative key tests.','quiet'));
  onDay(day).forEach(t=>add('tabs',t.id,t.title+(memory(t).reached===t.make().rows.length-1?' ✓':''),current===t.id));
  add('tabs','test'+day,'Timed check',current==='test'+day);
  add('tabs','report'+day,'Review',current==='report'+day);
  root.replaceChildren();
  if(units[current]){
    const t=units[current],s=memory(t),trace=t.make();
    root.append(reconstruct(t,s,trace));
    if(s.start){
      root.append(traceView(t,s,trace));
      if(s.reached===trace.rows.length-1)root.append(debrief(t,s,trace));
    }
  }else if(current.startsWith('test'))root.append(retest());
  else root.append(report());
}
$('save').onclick=download;
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
render();
