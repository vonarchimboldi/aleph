import {dot, singularGeometry, symmetricSpectrum} from './matrix.mjs';

export const centeredExample = [[2,2],[-2,-2],[1,-1],[-1,1]];
export const rectangular = [[2,2],[1,-1],[2,2]];
export const rectangularTarget = [4,3,2];
export const mean = values => values.reduce((sum,x)=>sum+x,0)/values.length;

export function sampleGaussian(count) {
  let seed = 4162;
  const draw = () =>{
    seed = (Math.imul(1664525,seed)+1013904223)>>>0;
    return (seed + .5)/4294967296;
  };
  return Array.from({length:count},()=>{
    const r=Math.sqrt(-2*Math.log(draw()));
    const t=2*Math.PI*draw();
    return [r*Math.cos(t),r*Math.sin(t)];
  });
}

export function jointNormal(rho, observed, mu = [1,-1]) {
  const covariance = [[4,6*rho],[6*rho,9]];
  return {
    covariance, mu, rho, observed,
    conditionalMean:mu[1]+1.5*rho*(observed-mu[0]),
    conditionalVariance:9*(1-rho*rho),
    points:z=>[mu[0]+2*z[0],mu[1]+3*(rho*z[0]+Math.sqrt(1-rho*rho)*z[1])]
  };
}

export function covarianceOf(rows, standardized = false) {
  const meanVector = [mean(rows.map(x=>x[0])),mean(rows.map(x=>x[1]))];
  const deltas = rows.map(([x,y])=>[x-meanVector[0],y-meanVector[1]]);
  const variance = [mean(deltas.map(([x])=>x*x)),mean(deltas.map(([,y])=>y*y))];
  const deviations = standardized ? variance.map(value=>Math.sqrt(value)||1) : [1,1];
  const points = deltas.map(([x,y])=>[x/deviations[0],y/deviations[1]]);
  const xy=mean(points.map(([x,y])=>x*y));
  return {points,meanVector,deviations,covariance:[[mean(points.map(([x])=>x*x)),xy],[xy,mean(points.map(([,y])=>y*y))]]};
}

const normalPoints=sampleGaussian(96);
export const examples = {
  exact: {rows:centeredExample, labels:null},
  units: {rows:centeredExample.map(([x,y])=>[4*x,y]),labels:null},
  redundant: {rows:[[-2,-2],[-1,-1],[1,1],[2,2]], labels:null},
  classes: {
    rows:normalPoints.map(([x,y],i)=>[x*2.7,(i%2===0?1:-1)*.8+y*.18]),
    labels:normalPoints.map((_,i)=>i%2===0)
  }
};

export function projectedGeometry(rows, theta, standardized = false) {
  const {points,covariance,meanVector,deviations} = covarianceOf(rows, standardized);
  const eigen = symmetricSpectrum(covariance);
  const direction = theta===undefined ? eigen.vectors[0] : [Math.cos(theta),Math.sin(theta)];
  const scores=points.map(point=>dot(direction,point));
  const projected=scores.map(score=>direction.map(value=>value*score));
  const captured=mean(scores.map(value=>value**2));
  const residual=mean(points.map(([x,y],index)=>(x-projected[index][0])**2+(y-projected[index][1])**2));
  const total=eigen.values.reduce((sum,value)=>sum+value,0);
  return {points,covariance,meanVector,deviations,eigen,direction,scores,projected,captured,residual,total};
}

// Compact SVD for the fixed full-column-rank three-by-two example.
export function rectangularFit(y) {
  const columns=[0,1].map(j=>rectangular.map(row=>row[j]));
  const gramMatrix=columns.map(col=>columns.map(other=>col.reduce((sum,value,i)=>sum+value*other[i],0)));
  const {values,vectors}=symmetricSpectrum(gramMatrix);
  const sigma=values.map(Math.sqrt);
  const left=vectors.map((v,i)=>rectangular.map(row=>dot(row,v)/sigma[i]));
  const coordinates=left.map(u=>u.reduce((sum,value,i)=>sum+value*y[i],0));
  const estimate=vectors[0].map((_,j)=>vectors.reduce((sum,v,i)=>sum+v[j]*coordinates[i]/sigma[i],0));
  const fitted=rectangular.map(row=>dot(row,estimate));
  return {gramMatrix,sigma,right:vectors,left,coordinates,estimate,fitted,residual:y.map((value,i)=>value-fitted[i])};
}

export const spectra = {fast:[6,2,.6,.15,.05],slow:[6,5,4,3,2]};
export function approximation(values,k) {
  const dropped=values.slice(k);
  const total=values.reduce((sum,value)=>sum+value**2,0);
  const squaredError=dropped.reduce((sum,value)=>sum+value**2,0);
  return {squaredError,spectralError:dropped[0]??0,retained:1-squaredError/total,stableRank:total/values[0]**2};
}

export function rankOneUpdate(delta) {
  const base=[[3,0],[0,2.8]];
  const updated=[[3,0],[0,2.8+delta]];
  return {base,updated,geometry:singularGeometry(updated),norm:Math.abs(delta)};
}
