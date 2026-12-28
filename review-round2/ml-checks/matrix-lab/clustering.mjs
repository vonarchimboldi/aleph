import {mountTutor} from './tutor.mjs';
import {session} from './clustering-prompts.mjs';
import {assign,days,describeFit,fitted,letters,project,run,squared,trace} from './clustering-model.mjs';

const byId=id=>document.getElementById(id);
const fmt=x=>String(Number(x.toFixed(2)));
const pair=row=>'('+row.map(fmt).join(', ')+')';
const colours=['#17685c','#a0441e'];
const edges='#4e6871';
const sx=x=>39+25*x, sy=y=>320-25*y;
const twoPlans=fitted.centres;
const pc=project(45);

// All diagrams use the original rental counts and the same scale on both axes.
function plot(id,{axis,centres,targets,labels,probe}) {
  const svg=byId(id);
  const line=(a,b,colour,dash='')=>'<line x1="'+sx(a[0])+'" y1="'+sy(a[1])+
    '" x2="'+sx(b[0])+'" y2="'+sy(b[1])+'" stroke="'+colour+'" stroke-width="1.6" stroke-dasharray="'+dash+'"/>';
  const label=(x,y,text,fill='#18332f',anchor='middle')=>'<text x="'+x+'" y="'+y+
    '" text-anchor="'+anchor+'" fill="'+fill+'">'+text+'</text>';
  const square=([x,y],r,stroke)=>'<rect x="'+(sx(x)-r)+'" y="'+(sy(y)-r)+
    '" width="'+(2*r)+'" height="'+(2*r)+'" fill="white" stroke="'+stroke+'" stroke-width="2.5"/>';
  const scene=[];
  for(let t=0;t<=12;t+=2) {
    scene.push(line([0,t],[12,t],'#dee8df'),line([t,0],[t,12],'#dee8df'),
      label(sx(t),338,t),label(23,sy(t)+4,t));
  }
  scene.push(label(187,356,'Morning rentals'),label(40,13,'Evening rentals','#18332f','start'));
  if(axis!==undefined) {
    const radians=axis*Math.PI/180;
    const dx=Math.cos(radians),dy=Math.sin(radians);
    const extent=6/Math.max(Math.abs(dx),Math.abs(dy));
    scene.push(line([6-extent*dx,6-extent*dy],[6+extent*dx,6+extent*dy],edges));
  }
  if(centres?.length===2) {
    const [[a,b],[c,d]]=centres;
    const mid=[(a+c)/2,(b+d)/2];
    const end=t=>[mid[0]+t*(d-b),mid[1]-t*(c-a)];
    scene.push('<defs><clipPath id="'+id+'-area"><rect x="39" y="20" width="300" height="300"/></clipPath></defs>',
      '<g clip-path="url(#'+id+'-area)">'+line(end(-20),end(20),edges,'6 5')+'</g>');
  }
  if(targets)days.forEach((point,i)=>{
    scene.push(line(point,targets[i],labels?colours[labels[i]]:edges,labels?'':'4 3'));
    if(!centres)scene.push(square(targets[i],4,edges));
  });
  centres?.forEach((c,j)=>scene.push(square(c,10,colours[j])));
  days.forEach(([x,y],i)=>{
    const colour=labels?colours[labels[i]]:'#1e4d48';
    scene.push('<circle cx="'+sx(x)+'" cy="'+sy(y)+'" r="5" fill="'+colour+'"/>',
      label(sx(x)+(i<3?0:17),sy(y)+(i<3?23:4),letters[i],colour));
  });
  if(probe)scene.push(label(sx(probe[0]),sy(probe[1])+6,'★','#503b95').replace('<text ','<text class="star" '));
  svg.innerHTML=scene.join('');
}

function showLine() {
  const angle=Number(byId('angle').value);
  const {feet,errors,loss,fraction}=project(angle);
  byId('degrees').textContent=angle+'°';
  plot('axis-plot',{axis:angle,targets:feet});
  byId('axis-readout').textContent='C → '+pair(feet[2])+' · Squared error '+fmt(errors[2])+
    '. Total error '+fmt(loss)+'. Variance retained '+fmt(100*fraction)+'%.';
}

function showCodes() {
  const mode=byId('codes').value;
  const centres=mode==='mean'?[[6,6]]:mode==='two'?twoPlans:null;
  const labels=centres?days.map(row=>centres.length===1?0:assign(row,centres).label):null;
  const targets=centres?labels.map(j=>centres[j]):pc.feet;
  plot('code-plot',{axis:mode==='line'?45:undefined,targets,centres,labels});
  const costs=targets.map((x,i)=>squared(x,days[i]));
  byId('code-readout').textContent='C → '+pair(targets[2])+'. Squared costs for A through F are '+
    costs.map(fmt).join(', ')+'. Total = '+fmt(costs.reduce((a,b)=>a+b,0))+'.';
}

const names={assign:'Assign to the nearest centre',move:'Update the centres',stable:'Check for changes'};
let steps,position;
function drawStep() {
  const {action,centres,labels,costs,loss}=steps[position];
  const previous=steps[position-1];
  plot('fit-plot',{centres,labels,targets:labels.map(j=>centres[j])});
  byId('step-name').textContent='Step '+(position+1)+' of '+steps.length+' · '+names[action];
  byId('centres').textContent='c₁ = '+pair(centres[0])+' and c₂ = '+pair(centres[1]);
  byId('back').disabled=position===0;
  byId('forward').disabled=position===steps.length-1;
  const groups=centres.map((_,j)=>letters.filter((_,i)=>labels[i]===j).join(', '));
  byId('fit-readout').textContent='Group 1 { '+groups[0]+' } · Group 2 { '+groups[1]+' }. J = '+fmt(loss)+
    (previous&&previous.loss>loss?' (down by '+fmt(previous.loss-loss)+').':'.');
  const changed=previous?letters.filter((_,i)=>previous.labels[i]!==labels[i]):[];
  const notes={
    assign:previous?'Day '+changed.join(', ')+' switches. Keep the centres fixed until all rows have chosen.':
      'The centres are still at the selected days. Add the smaller number in each row to get J.',
    move:'Keep the groups while moving the squares. A day can now be closer to another centre. Check it on the next assignment.',
    stable:'All six choices agree with the previous groups. Another update would reproduce the same two means.'
  };
  byId('fit-note').textContent=notes[action];
  const rows=days.map((point,i)=>{
    const {costs:distances,label}=assign(point,centres);
    const tr=document.createElement('tr');
    if(label!==labels[i])tr.className='switch';
    const cells=[letters[i]+' '+pair(point),...distances.map(fmt),labels[i]+1,fmt(costs[i])];
    cells.forEach((value,j)=>{
      const cell=document.createElement(j?'td':'th');
      if(!j)cell.scope='row';
      cell.textContent=value;
      tr.append(cell);
    });
    return tr;
  });
  byId('cost-rows').replaceChildren(...rows);
}
function restart() {
  steps=run(...byId('seeds').value.split(',').map(Number));
  position=0;
  drawStep();
}

function probe() {
  const point=['am','pm'].map(key=>{
    const value=byId(key).value;
    byId(key+'-value').textContent=value;
    return Number(value);
  });
  const {costs,label}=assign(point,twoPlans);
  plot('probe-plot',{centres:twoPlans,labels:fitted.labels,probe:point});
  const tie=costs[0]===costs[1];
  byId('probe-readout').textContent=pair(point)+' costs '+costs[0]+' at plan 1 and '+costs[1]+
    ' at plan 2. '+(tie?'Tie. The tie rule selects plan 1.':'Use plan '+(label+1)+'.');
}

function compareStarts() {
  const points=[0,2,5,7,12].map(x=>[x,0]);
  const initial=byId('restart-pair').value.split(',').map(x=>[Number(x),0]);
  const last=trace(points,initial).at(-1);
  const summaries=describeFit(points,last).map(({members,sum},j)=>
    '{'+members.map(x=>x[0]).join(', ')+'} has mean '+last.centres[j][0]+' and cost '+sum+'.');
  byId('restart-result').textContent=summaries.join(' ')+' Total J = '+last.loss+'.';
}

mountTutor('pca-k-means',session,'PCA-to-k-means');
byId('angle').addEventListener('input',showLine);
byId('best-line').onclick=()=>{byId('angle').value='45';showLine();};
byId('codes').onchange=showCodes;
byId('seeds').onchange=restart;
byId('back').onclick=()=>{position--;drawStep();};
byId('forward').onclick=()=>{position++;drawStep();};
byId('restart').onclick=restart;
for(const key of ['am','pm'])byId(key).addEventListener('input',probe);
byId('restart-pair').onchange=compareStarts;
showLine();
showCodes();
restart();
probe();
compareStarts();
byId('profiles').innerHTML=describeFit(days,fitted).map(({members,rms},j)=>{
  const ranges=[0,1].map(axis=>{
    const values=members.map(x=>x[axis]);
    return Math.min(...values)+'–'+Math.max(...values);
  });
  return '<div class="formula"><strong>Group '+(j+1)+' · '+members.length+' days</strong><br>Centre '+
    pair(twoPlans[j])+'<br>Morning '+ranges[0]+' · Evening '+ranges[1]+'<br>RMS distance '+fmt(rms)+'</div>';
}).join('');
