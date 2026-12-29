import {algorithms,sortTrace,parseKeys,timeline,audit} from './sorting.mjs';

const byId=id=>document.getElementById(id);
function element(tag,text,cls){
  const node=document.createElement(tag);
  if(text!==undefined) node.textContent=text;
  if(cls)node.className=cls;
  return node;
}
const letters=row=>row.array.map(x=>x.tag).join(' ');
const counters={tests:'Key tests',swaps:'Swap calls',writes:'Array writes',extra:'Aux. writes'};
const params=new URLSearchParams(location.search);
let frames,position,id,keys,mode,attempts,storeKey;
let available=true;
for(const [key,alg] of Object.entries(algorithms)){
  byId('algorithm').add(new Option(alg.name,key));
  const block=element('article');
  block.append(element('h3',alg.name),element('p',alg.rule),element('p',alg.trap,'quiet'));
  byId('guide').append(block);
}
byId('algorithm').value=Object.hasOwn(algorithms,params.get('sort'))?params.get('sort'):'bottom';

function store(){
  try{localStorage.setItem(storeKey,JSON.stringify(attempts));}
  catch{available=false;}
  const missed=attempts.find(x=>x.errors.length);
  byId('record').textContent=attempts.length+' checks for this algorithm, input and step setting. '+
    (missed?'First recorded discrepancy at step '+missed.index+'. ':'')+
    (available?'':'Storage unavailable. Download the report before leaving.');
}

function loadRun(){
  try{
    const values=parseKeys(byId('keys').value);
    const selected=byId('algorithm').value;
    const trace=sortTrace(selected,values);
    keys=values;
    id=selected;
    mode=byId('mode').value;
    frames=timeline(trace,mode);
    byId('invalid').textContent='';
    byId('run').hidden=false;
  }catch(error){
    byId('invalid').textContent=error.message;
    byId('run').hidden=true;
    return;
  }
  const alg=algorithms[id];
  byId('heading').textContent=alg.name+' · '+(alg.stable?'Stable':'Can reorder ties');
  byId('rule').textContent=alg.rule;
  byId('trap').textContent=alg.trap;
  byId('position').max=frames.length-1;
  byId('from').max=frames.length-1;
  byId('from').value=1;
  byId('code').replaceChildren(...alg.lines.map(line=>element('li',line)));
  byId('work').value=byId('reason').value='';
  byId('feedback').replaceChildren();
  storeKey='aleph:sorting-debugger:v1:'+id+':'+mode+':'+keys.join(',');
  attempts=[];
  try{
    const saved=JSON.parse(localStorage.getItem(storeKey));
    if(Array.isArray(saved))attempts=saved;
  }catch{available=false;}
  store();
  go(0);
}

function go(index){
  position=index;
  const step=frames[index],prev=frames[index-1];
  byId('position').value=index;
  byId('position-label').textContent='Step '+index+' / '+(frames.length-1);
  byId('prev').disabled=byId('start').disabled=index===0;
  byId('next').disabled=byId('pass').disabled=byId('finish').disabled=index===frames.length-1;
  const boxes=step.array.map((row,j)=>{
    const cell=element('div',undefined,'cell');
    cell.append(element('small',j),element('strong',row.v),element('span',row.tag.at(-1)));
    if(step.fixed.includes(j)||step.action==='Done')cell.classList.add('final');
    if(step.active.includes(j))cell.classList.add('active');
    if(prev && prev.array[j]!==row)cell.classList.add('changed');
    return cell;
  });
  byId('array').replaceChildren(...(boxes.length?boxes:[element('span','[ ] · Empty input')]));
  byId('why').replaceChildren(element('strong',step.action+' · '),step.why);
  const vars=Object.entries(step.vars).map(([k,v])=>k+'='+v);
  byId('vars').textContent=vars.length?'Variables   '+vars.join('   '):'';
  byId('aux').textContent=step.aux;
  byId('metrics').replaceChildren(...Object.entries(counters).map(([key,name])=>{
    const box=element('div');
    box.append(element('small',name),element('strong',step.counts[key]));
    if(prev&&prev.counts[key]!==step.counts[key])box.className='changed';
    return box;
  }));
  byId('proof').textContent=step.proof?'Verified · '+step.proof:'';
  [...byId('code').children].forEach((line,i)=>line.classList.toggle('executed',i+1===step.line));
  const ledger=byId('ledger');
  ledger.replaceChildren();
  frames.slice(0,index+1).forEach((row,j)=>{
    const tr=element('tr');
    const jump=element('button',j,'subtle');
    jump.onclick=()=>go(j);
    const td=element('td');
    td.append(jump);
    tr.append(td);
    if(j===index)tr.setAttribute('aria-current','step');
    for(const value of [row.action,letters(row)||'[]',...Object.keys(counters).map(k=>row.counts[k]),row.proof||'—'])
      tr.append(element('td',value));
    ledger.append(tr);
  });
  byId('ledger').parentElement.scrollTop=byId('ledger').parentElement.scrollHeight;
}
if(byId('algorithm').value==='bottom')byId('mode').value='passes';
byId('setup').onsubmit=e=>{e.preventDefault();loadRun();};
byId('algorithm').onchange=byId('mode').onchange=loadRun;
byId('keys').oninput=()=>{
  byId('invalid').textContent='Load the trace to use these keys.';
  byId('run').hidden=true;
};
byId('examples').onclick=e=>{
  if(e.target.dataset.keys){
    byId('keys').value=e.target.dataset.keys;
    loadRun();
  }
};
byId('start').onclick=()=>go(0);
byId('prev').onclick=()=>go(position-1);
byId('next').onclick=()=>go(position+1);
byId('pass').onclick=()=>go(frames.findIndex((step,i)=>i>position&&step.proof));
byId('finish').onclick=()=>go(frames.length-1);
byId('position').oninput=e=>go(Number(e.target.value));
byId('skip').onclick=()=>{
  if(position===frames.length-1)go(0);
  byId('from').value=position+1;
  byId('work').value='';
  byId('reason').value='';
  byId('feedback').replaceChildren();
  byId('work').focus();
};

byId('audit').onsubmit=e=>{
  e.preventDefault();
  const raw=byId('work').value;
  const from=Number(byId('from').value);
  const area=byId('feedback');
  area.replaceChildren();
  let result;
  try{result=audit(frames,raw,from);}
  catch(error){area.textContent=error.message;return;}
  const {index,errors,offset}=result;
  const before=frames[index-1],after=frames[index];
  const record={date:new Date().toISOString(),from,raw,reason:byId('reason').value,index,errors};
  attempts.push(record);
  store();
  go(Math.min(index,frames.length-1));
  if(!errors.length){
    area.append(element('strong','Matched '+(offset+1)+' submitted rows through step '+index+'.'),
      element('p',after.proof||'The fields you supplied match. Try predicting the next checkpoint.'));
    return;
  }
  area.append(element('strong','First difference · Submitted row '+(offset+1)+' · Step '+index),
    element('p','Before · '+(letters(before)||'[]')));
  if(after){
    area.append(element('p',after.action+' · '+after.why),
      element('p','Expected · '+(letters(after)||'[]')));
  }
  area.append(element('p','Submitted · '+raw.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)[offset]));
  for(const message of errors)area.append(element('p',message));
  if(after?.aux)area.append(element('p',after.aux));
  if(after?.proof)area.append(element('p','Check this property on your row. '+after.proof));
  area.append(element('p','Rewind one step. Check the bounds and the tie rule. Rewrite just that row before continuing.'));
};

function download(filename,contents,type){
  const url=URL.createObjectURL(new Blob([contents],{type}));
  const a=element('a');
  a.href=url;
  a.download=filename;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
byId('download').onclick=()=>{
  const data={algorithm:algorithms[id],keys,mode,attempts,frames:frames.map(f=>({...f,array:letters(f)}))};
  download(id+'-trace.json',JSON.stringify(data,null,2),'application/json');
};
byId('sheet').onclick=()=>{
  const rows=['Step,Array,Tests,Swaps,Writes,Auxiliary writes,Variables,Invariant,Reason'];
  frames.forEach((step,i)=>rows.push(i+','+(i?'':letters(step))+',,,,,,,'));
  download(id+'-worksheet.csv',rows.join('\n'),'text/csv');
};
loadRun();
