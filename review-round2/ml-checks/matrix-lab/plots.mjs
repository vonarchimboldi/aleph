import {apply, dot, quad} from './matrix.mjs';

const ink = '#223a33', green = '#17685c', orange = '#a04b26', purple = '#594383', gray = '#7d958a';
const circle = count => Array.from({length:count+1}, (_,i) => {
  const theta = i * 2 * Math.PI / count;
  return [Math.cos(theta), Math.sin(theta)];
});
const format = number => Math.abs(number) < .005 ? '0' : number.toFixed(2);

export function setup(canvas, radius) {
  const ctx = canvas.getContext('2d');
  const [width, height] = [canvas.width, canvas.height];
  ctx.clearRect(0, 0, width, height);
  const unit = Math.min(width - 38, height - 24) / (2 * radius);
  const px = x => width / 2 + x * unit, py = y => height / 2 - y * unit;
  ctx.font = '13px system-ui,sans-serif';
  function line(points, color, weight, dashed = false) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.setLineDash(dashed ? [6,4] : []);
    ctx.beginPath();
    let drawing = false;
    for (const point of points) {
      if (!point) { drawing = false; continue; }
      const [x,y] = point;
      if (drawing) ctx.lineTo(px(x),py(y));
      else ctx.moveTo(px(x),py(y));
      drawing = true;
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const label = (text,x,y,color=ink) => {
    ctx.fillStyle = color;
    ctx.fillText(text,Math.min(width-30,Math.max(5,px(x))),Math.min(height-5,Math.max(15,py(y))));
  };
  function arrow(a,b,color,text) {
    if (Math.hypot(a[0]-b[0],a[1]-b[1]) < 1e-10) return;
    line([a,b],color,2.5);
    const ang = Math.atan2(py(b[1])-py(a[1]), px(b[0])-px(a[0]));
    const [x,y] = [px(b[0]),py(b[1])];
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x,y);
    for (const delta of [-.5,.5]) ctx.lineTo(x-10*Math.cos(ang+delta), y-10*Math.sin(ang+delta));
    ctx.closePath();
    ctx.fill();
    if (text) label(text, b[0] + .065 * radius, b[1] + .085 * radius, color);
  }
  function point([x,y],color,size=3) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px(x),py(y),size,0,2*Math.PI);
    ctx.fill();
  }
  line([[-radius,0],[radius,0]],'#c4d1c9',1);
  line([[0,-radius],[0,radius]],'#c4d1c9',1);
  return {line, arrow, label, point};
}

export function rotationPlot(canvas, t, x, step, turn, readout) {
  const view = setup(canvas, 1.7);
  view.line(circle(180), gray, 1, true);
  view.arrow([0,0], x, gray, 'x');
  view.arrow(x, step, orange, 'x+tJx');
  view.arrow([0,0], turn, green, 'eᵗᴶx');
  readout.textContent = 't = ' + format(t) + '. Euler-step length ' + format(Math.hypot(...step)) +
    '. Exact rotation length ' + format(Math.hypot(...turn)) + '.';
}

export function actionPlot(canvas, A, x, K, S, readout) {
  const view = setup(canvas, 2.85);
  view.line(circle(180),gray,1,true);
  const Ax = apply(A,x);
  const Sx = apply(S,x);
  const Kx = apply(K,x);
  const q = dot(x,Ax);
  view.arrow([0,0],x,gray,'x');
  view.arrow([0,0],Sx,green,'Sx');
  view.arrow(Sx,Ax,orange,'+Kx');
  view.arrow([0,0],Ax,purple,'Ax');
  if (Math.abs(q) > .03) view.line([[0,0],x.map(v=>v*q)],gray,2,true);
  readout.textContent = 'xᵀAx = ' + format(q) + ' · xᵀSx = ' + format(dot(x,Sx)) +
    ' · xᵀKx = ' + format(dot(x,Kx)) + ' · ‖Ax‖ = ' + format(Math.hypot(...Ax));
}

export function quadPlot(canvas, S, vectors, x, readout) {
  const view = setup(canvas,2.34);
  const directions = circle(240);
  view.line(directions,gray,1,true);
  for (const level of [1,-1]) {
    const curve = directions.map(u=>{
      const q = quad(S,u);
      if (q * level <= 0) return null;
      const r = Math.sqrt(level / q);
      return r <= 2.45 ? [r*u[0],r*u[1]] : null;
    });
    view.line(curve,level > 0 ? green : orange,2);
  }
  for (const [i,v] of vectors.entries()) {
    view.line([v.map(c=>-2.26*c),v.map(c=>2.26*c)],purple,1,true);
    view.label(i===0?'q₊':'q₋', 1.52*v[0],1.52*v[1]+.05,purple);
  }
  view.arrow([0,0],x,ink,'x');
  readout.textContent = 'Along this unit direction, xᵀSx = ' + format(quad(S,x)) + '.';
}

export function stretchPlot(canvas, A, geometry, mode, x) {
  const stages = {stretch: geometry.H, full: A};
  const T = stages[mode];
  const view = setup(canvas, Math.max(1.35,1.18*geometry.sigma[0]));
  const unit = circle(180);
  view.line(unit,gray,1.2,true);
  view.line(unit.map(v=>apply(T,v)),green,2);
  for (const [i,v] of geometry.right.entries()) {
    view.arrow([0,0],v,gray,i===0?'v₊':'v₋');
    view.arrow([0,0],apply(T,v), i===0 ? green : orange, i===0?'σ₊':'σ₋');
  }
  if (x) view.arrow([0,0],apply(T,x),purple);
}
