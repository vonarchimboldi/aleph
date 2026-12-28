import {projectedGeometry} from './week-model.mjs';

// The two columns give morning and evening rentals on the same six days.
export const days = [[1,3],[3,3],[5,3],[9,7],[9,9],[9,11]];
export const letters = [...'ABCDEF'];
export const squared = (x,y) => (x[0]-y[0])**2 + (x[1]-y[1])**2;

export function project(angle) {
  const fit = projectedGeometry(days,angle*Math.PI/180);
  const feet = fit.projected.map(row=>row.map((x,j)=>x+fit.meanVector[j]));
  const errors = days.map((x,i)=>squared(x,feet[i]));
  return {feet,errors,loss:errors.reduce((a,b)=>a+b,0),fraction:fit.captured/fit.total};
}

export function assign(x,centres) {
  const costs = centres.map(centre=>squared(x,centre));
  const label = costs[0]<=costs[1]?0:1;
  return {costs,label};
}

function update(groups) {
  return groups.map(group=>{
    if (!group.length) throw Error('Each centre needs a day. Pick two distinct starting days.');
    return [0,1].map(j=>group.reduce((sum,row)=>sum+row[j],0)/group.length);
  });
}

// Keep the labels fixed during a move. A nearest-centre comparison belongs
// to the next assignment step, even if the boundary has already moved.
export function trace(rows,seeds) {
  const steps = [];
  function record(action,centres,labels) {
    const costs = rows.map((row,i)=>squared(row,centres[labels[i]]));
    steps.push({action,centres,labels,costs,loss:costs.reduce((a,b)=>a+b,0)});
  }
  let centres = seeds;
  let previous;
  while (true) {
    const labels = rows.map(x=>assign(x,centres).label);
    if (previous && labels.every((label,i)=>label===previous[i])) {
      record('stable',centres,labels);
      return steps;
    }
    record('assign',centres,labels);
    const groups = centres.map((_,j)=>rows.filter((_,i)=>labels[i]===j));
    centres = update(groups);
    record('move',centres,labels);
    previous = labels;
  }
}

export const run = (a,b)=>trace(days,[days[a],days[b]]);
export const fitted = run(1,2).at(-1);

export function describeFit(rows,step) {
  return step.centres.map((centre,j)=>{
    const members = rows.filter((_,i)=>step.labels[i]===j);
    const sum = members.reduce((s,x)=>s+squared(x,centre),0);
    return {members,sum,rms:Math.sqrt(sum/members.length)};
  });
}
