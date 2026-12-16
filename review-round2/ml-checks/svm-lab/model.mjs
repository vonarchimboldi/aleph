import {sigmoid} from "../logistic-lab/model.mjs";

export function lineTrainingSet(move) {
  return [
    {x:-3,y:-1}, {x:-1,y:-1},
    {x:move==="near"?1:2,y:1}, {x:move==="far"?5:4,y:1}
  ];
}

export function trainPerceptron(rows, order) {
  let w=0, b=0;
  const updates=[];
  for(let pass=0;pass<100;pass++) {
    const before=updates.length;
    for(const index of order) {
      const {x,y}=rows[index];
      if(y*(w*x+b)>0) continue;
      w+=y*x;
      b+=y;
      updates.push({x,y,w,b});
    }
    if(updates.length===before) return {w,b,updates,converged:true};
  }
  return {w,b,updates,converged:false};
}

// In one dimension, the entire feasible interval lies between these two points.
export function fitMarginLine(rows) {
  const left=Math.max(...rows.filter(row=>row.y===-1).map(row=>row.x));
  const right=Math.min(...rows.filter(row=>row.y===1).map(row=>row.x));
  if(left>=right) throw Error("This example needs a gap between the classes.");
  return {w:2/(right-left),b:-(left+right)/(right-left),left,right};
}

export function lineGeometry(rows,{w,b}) {
  return {boundary:-b/w,margin:Math.min(...rows.map(({x,y})=>y*(w*x+b)/Math.abs(w)))};
}

export function losses(margin) {
  return [Math.max(0,-margin),Math.log1p(Math.exp(-margin)),Math.max(0,1-margin)];
}

export function updateExample({x,y,w,b,rate,lambda}) {
  const score=w*x+b, margin=y*score;
  const perceptronSignal=margin<=0?y:0;
  const logisticSignal=Number(y===1)-sigmoid(score);
  const hingeSignal=margin<1?y:0;
  return {
    score,margin,
    perceptron:{w:w+rate*perceptronSignal*x,b:b+rate*perceptronSignal},
    logistic:{w:w+rate*logisticSignal*x,b:b+rate*logisticSignal},
    svm:{w:(1-rate*lambda)*w+rate*hingeSignal*x,b:b+rate*hingeSignal}
  };
}

const dot = ([a,b],[c,d]) => a*c+b*d;
export const xorRows = [[-1,-1],[-1,1],[1,-1],[1,1]].map(x=>({x,y:x[0]*x[1]<0?1:-1}));
const productKernel = ([a,b],[c,d]) => (a*b)*(c*d);
const quadraticKernel = (x,z) => dot(x,z)**2;

export function fitXor(mode) {
  if(mode==="linear") {
    // Symmetry makes w=0, b=0 a soft-margin optimum for unweighted XOR.
    return {score:()=>0,support:[],separates:false};
  }
  const kernel=mode==="product"?productKernel:quadraticKernel;
  // The four corners have equal dual weights by symmetry. Choose their common
  // value so each signed training score is exactly one.
  const first=xorRows[0];
  const signedSum=xorRows.reduce((sum,row)=>sum+first.y*row.y*kernel(row.x,first.x),0);
  const weight=1/signedSum;
  return {
    score:x=>xorRows.reduce((sum,row)=>sum+weight*row.y*kernel(row.x,x),0),
    support:xorRows,
    weight,
    separates:true
  };
}
