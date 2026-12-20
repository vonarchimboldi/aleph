import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {apply, transpose} from '../review-round2/ml-checks/matrix-lab/matrix.mjs';
import {sessions} from '../review-round2/ml-checks/matrix-lab/prompts.mjs';
import {weekPrompts} from '../review-round2/ml-checks/matrix-lab/week-prompts.mjs';
import {approximation, centeredExample, covarianceOf, examples, jointNormal, projectedGeometry,
  rankOneUpdate, rectangular, rectangularFit, rectangularTarget, spectra} from '../review-round2/ml-checks/matrix-lab/week-model.mjs';

function near(actual, expected) {
  if(Array.isArray(expected)) {
    assert.equal(actual.length,expected.length);
    actual.forEach((item,i)=>near(item,expected[i]));
  } else assert(Math.abs(actual-expected)<1e-9, 'Expected '+expected+', got '+actual);
}

const A=[[1,2],[0,0]], Q=[[0,-1],[1,0]];
near(apply(A,[3,-1]),[1,0]);
near(apply(A,[-2,1]),[0,0]);
near(apply(transpose(A),[3,7]),[3,6]);
near(apply(transpose(Q),apply(A,apply(Q,[1,0]))),[0,-2]);
const positive=jointNormal(.5,3);
near(positive.covariance,[[4,3],[3,9]]);
near(positive.conditionalMean,.5);
near(positive.conditionalVariance,6.75);
near(positive.points([1,0]),[3,.5]);
const negative=jointNormal(-.75,3);
near(negative.conditionalMean,-3.25);
near(negative.conditionalVariance,63/16);
near(jointNormal(0,4).conditionalVariance,9);
near(jointNormal(1,3).conditionalVariance,0);

const pca=projectedGeometry(centeredExample);
near(pca.covariance,[[2.5,1.5],[1.5,2.5]]);
near(pca.eigen.values,[4,1]);
near(pca.captured,4);
near(pca.residual,1);
near(pca.captured+pca.residual,pca.total);
near(pca.scores,[2*Math.sqrt(2),-2*Math.sqrt(2),0,0]);
near(covarianceOf(examples.units.rows).covariance,[[40,6],[6,2.5]]);
near(covarianceOf(examples.units.rows,true).covariance,[[1,.6],[.6,1]]);
near(projectedGeometry(examples.redundant.rows).residual,0);

const fit=rectangularFit(rectangularTarget);
near(fit.gramMatrix,[[9,7],[7,9]]);
near(fit.sigma,[4,Math.sqrt(2)]);
near(fit.estimate,[9/4,-3/4]);
near(fit.fitted,[3,3,3]);
near(fit.residual,[1,0,-1]);
near([0,1].map(j=>rectangular.reduce((sum,row,i)=>sum+row[j]*fit.residual[i],0)),[0,0]);

const truncated=approximation([6,3,2],1);
near(truncated.spectralError,3);
near(truncated.squaredError,13);
near(truncated.retained,36/49);
assert(approximation(spectra.fast,2).retained>.95);
assert(approximation(spectra.slow,2).retained<.95);
near(approximation(spectra.slow,5).spectralError,0);
near(rankOneUpdate(.2).geometry.sigma,[3,3]);
near(rankOneUpdate(.3).geometry.sigma,[3.1,3]);

const base=new URL('../review-round2/ml-checks/',import.meta.url);
const hub=await readFile(new URL('matrix-geometry-week.html',base),'utf8');
const pages = ['matrix-linear-transformations.html','matrix-quadratic-forms.html','matrix-gaussian-covariance.html',
  'matrix-pca.html','matrix-svd-polar.html','matrix-low-rank.html'];
for (const [index,page] of pages.entries()) {
  const day=index+1;
  const html=await readFile(new URL(page,base),'utf8');
  assert(hub.includes(page));
  assert(html.includes('Session '+day+' of 6'));
  if (index+1<pages.length) assert(html.includes(pages[index+1]));
  const curriculum=day===2?sessions[1]:day===5?sessions[2]:weekPrompts[day];
  assert.equal(curriculum.diagnostic.length,3);
  assert(curriculum.guided.length>=4 && curriculum.assessment.length>=4);
  for (const step of curriculum.guided) {
    assert(html.includes('id="'+step.id+'"'),page+' '+step.id);
    assert(html.includes('id="'+step.result+'" hidden'),page+' '+step.result);
  }
  for (const q of [...curriculum.diagnostic,...curriculum.assessment,
    ...curriculum.guided.flatMap(item=>[item.item,item.followUp])]) {
    assert(q.explanation && q.choices[q.answer]);
    assert.equal(new Set(q.choices).size,q.choices.length);
  }
}
console.log('Verified six linked sessions, tutor wiring, covariance and conditionals, PCA data, rectangular fit, truncation and rank-one updates.');
