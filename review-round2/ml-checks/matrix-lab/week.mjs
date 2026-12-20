import {apply, dot, symmetricSpectrum} from './matrix.mjs';
import {setup} from './plots.mjs';
import {mountTutor} from './tutor.mjs';
import {weekPrompts} from './week-prompts.mjs';
import {approximation, examples, jointNormal, projectedGeometry, rankOneUpdate,
  sampleGaussian, spectra} from './week-model.mjs';

const $=id=>document.getElementById(id);
const text=(id,content)=>{$(id).textContent=content;};
const format=x=>Math.abs(x)<5e-4?'0':String(Number(x.toFixed(3)));
const pair=x=>'('+x.map(format).join(', ')+')';
const gray='#7a9288', green='#17685c', orange='#a04b26', purple='#594383', soft='#76a496';
const origin=[0,0];
const range=(id,draw)=>$(id).addEventListener('input',draw);

function transformationLab() {
  const A=[[1,2],[0,0]];
  function draw() {
    const angle=Number($('map-angle').value);
    const t=angle*Math.PI/180;
    const x=[Math.cos(t),Math.sin(t)];
    const row=[1/Math.sqrt(5),2/Math.sqrt(5)];
    const visible=row.map(value=>value*dot(row,x));
    const output=apply(A,x);
    const view=setup($('map-plot'),2.55);
    view.line([[-2.3,1.15],[2.3,-1.15]],orange,1.4,true);
    view.line([[-1.15,-2.3],[1.15,2.3]],green,1.4,true);
    view.arrow(origin,x,gray,'x');
    view.arrow(origin,visible,green);
    view.arrow(visible,x,orange);
    view.arrow(origin,output,purple,'Ax');
    text('map-angle-value',angle+'°');
    text('map-readout','x = '+pair(x)+' · Visible input '+pair(visible)+' · Ax = '+pair(output)+'.');
  }
  range('map-angle',draw);
  draw();
}

function gaussianLab() {
  const normals=sampleGaussian(140);
  function draw() {
    const rho=Number($('rho').value);
    const normal=jointNormal(rho,Number($('observation').value));
    const {values,vectors}=symmetricSpectrum(normal.covariance);
    const {conditionalVariance,conditionalMean,observed,mu}=normal;
    const view=setup($('gaussian-plot'),8.2);
    for(const z of normals) view.point(normal.points(z),soft,2.1);
    for(const r of [1,2]) {
      const contour=Array.from({length:101},(_,i)=>{
        const angle=i*2*Math.PI/100;
        const c=r*Math.sqrt(Math.max(0,values[0]))*Math.cos(angle);
        const s=r*Math.sqrt(Math.max(0,values[1]))*Math.sin(angle);
        return mu.map((m,j)=>m+c*vectors[0][j]+s*vectors[1][j]);
      });
      view.line(contour,green,r===1?1.3:2);
    }
    view.line([[observed,-7.8],[observed,7.3]],orange,1,true);
    const deviation=Math.sqrt(conditionalVariance);
    view.line([[observed,conditionalMean-deviation],[observed,conditionalMean+deviation]],orange,3);
    view.point([observed,conditionalMean],orange,5);
    view.point(mu,green,4);
    text('rho-value',format(rho));
    text('observation-value',format(observed));
    text('gaussian-readout','Var(X) = 4 · Var(Y) = 9 · Cov(X,Y) = '+format(6*rho)
      +' · Principal variances '+pair(values)+' · Conditional mean '+format(conditionalMean)
      +' · Conditional variance '+format(conditionalVariance)+'.');
  }
  range('rho',draw);
  range('observation',draw);
  draw();
}

function pcaLab() {
  function draw(best=false) {
    const ex=examples[$('pca-data').value];
    const isStandard=$('standardized').checked;
    const model=projectedGeometry(ex.rows,best?undefined:Number($('pca-angle').value)*Math.PI/180,isStandard);
    const {points,projected,direction,captured,residual,total,eigen}=model;
    if (best) {
      const angle=(Math.atan2(direction[1],direction[0])*180/Math.PI+180)%180;
      $('pca-angle').value=angle;
      text('pca-angle-value',format(angle)+'°');
    } else text('pca-angle-value',$('pca-angle').value+'°');
    const radius=Math.max(2,1.12*Math.max(...points.map(point=>Math.hypot(...point))));
    const view=setup($('pca-plot'),radius);
    view.line([direction.map(x=>-radius*x),direction.map(x=>radius*x)],green,2);
    points.forEach((point,i)=>{
      view.line([point,projected[i]],gray,1,true);
      view.point(projected[i],green,2.2);
      view.point(point,ex.labels?.[i]?orange:purple,3.4);
    });
    text('pca-readout','Captured variance '+format(captured)+' of '+format(total)+' ('+
      (100*captured/total).toFixed(1)+'%) · Average squared error '+format(residual)+
      ' · Principal variances '+pair(eigen.values)+'.');
  }
  range('pca-angle',()=>draw());
  for(const id of ['pca-data','standardized']) $(id).addEventListener('change',()=>draw());
  $('pca-best').addEventListener('click',()=>draw(true));
  draw();
}

function lowRankLab() {
  function drawSpectrum() {
    const canvas=$('decay-plot');
    const ctx=canvas.getContext('2d');
    const values=spectra[$('decay').value];
    const count=Number($('keep-rank').value);
    const {squaredError,spectralError,retained,stableRank}=approximation(values,count);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const bottom=canvas.height-39, left=30, right=canvas.width-15, top=28;
    const width=(right-left)/values.length;
    ctx.font='15px system-ui,sans-serif';
    ctx.textAlign='center';
    for(const [i,value] of values.entries()) {
      const center=left+(i+.5)*width;
      const height=value/values[0]*(bottom-top);
      ctx.fillStyle=i<count?green:orange;
      ctx.fillRect(center-22,bottom-height,44,height);
      ctx.fillText(format(value),center,bottom-height-6);
      ctx.fillStyle='#223a33';
      ctx.fillText('σ'+(i+1),center,bottom+21);
    }
    text('keep-value',count);
    text('decay-readout','Worst-case error '+format(spectralError)+' · Squared Frobenius error '+
      format(squaredError)+' · Retained energy '+(100*retained).toFixed(1)+'% · Stable rank '+format(stableRank)+'.');
  }
  function drawUpdate() {
    const delta=Number($('update-delta').value);
    const {geometry,norm}=rankOneUpdate(delta);
    const leading=delta<.2?'horizontal':delta>.2?'vertical':'both axes tie';
    text('delta-value',format(delta));
    text('update-readout','Operator norm of update '+format(norm)+' · Singular values '+pair(geometry.sigma)+
      ' · Leading direction: '+leading+'.');
  }
  $('decay').addEventListener('change',drawSpectrum);
  range('keep-rank',drawSpectrum);
  range('update-delta',drawUpdate);
  drawSpectrum();
  drawUpdate();
}

const session=Number(document.body.dataset.weekSession);
const visuals = {1:transformationLab,3:gaussianLab,4:pcaLab,6:lowRankLab};
mountTutor('week-'+session,weekPrompts[session],session);
visuals[session]();
