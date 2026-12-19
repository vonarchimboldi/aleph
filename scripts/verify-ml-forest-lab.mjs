import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fitTree} from '../review-round2/ml-checks/tree-lab/model.mjs';
import {bootstrap, ensembleScore, featureSubset, features, fitEnsemble, meanVarianceRatio, metrics,
  random, sampleIsland, score, squaredLossParts} from '../review-round2/ml-checks/forest-lab/model.mjs';

const train = sampleIsland(156,663), test = sampleIsland(1000,7437);
const fit = depth => fitTree(train,{maxDepth:depth});
const moderate = fit(4), deep = fit(16);
const result = (tree,rows) => metrics(rows,x => score(tree,x)).accuracy;
assert.equal(result(deep,train),1);
assert.equal(result(moderate,test),.733);
assert.equal(result(deep,test),.685);
assert(train.every(row => !test.some(other => other.x[0] === row.x[0] && other.x[1] === row.x[1])));
const changed = fitTree(train.map(row => row.id === 139 ? {...row,label:1-row.label} : row),{maxDepth:16});
assert.notEqual(deep.feature,changed.feature);
const original = [...'ABCDEFGH'];
const sample = bootstrap(original,random(103));
assert.equal(sample.length,original.length);
assert.equal(new Set(sample).size,5);
assert.deepEqual(featureSubset(6,2,() => 0),[0,1]);

const bagging = fitEnsemble(train,31), forest = fitEnsemble(train,31,2);
const freshDraw = random(916);
for (const [i,bag] of bagging.entries()) {
  const data = bootstrap(train,freshDraw);
  const sum = data.reduce((total,row) => total+row.label,0);
  assert.equal(forest[i].count,bag.count);
  assert.equal(forest[i].positive,sum);
  assert.equal(bag.positive,sum);
}
function verifySubset(node) {
  if (!node.left) return;
  assert.equal(new Set(node.features).size,2);
  assert(node.features.includes(node.feature));
  verifySubset(node.left);
  verifySubset(node.right);
}
forest.forEach(verifySubset);
assert.equal(metrics(test,x => ensembleScore(bagging,x)).accuracy,.744);
assert.equal(metrics(test,x => ensembleScore(forest,x)).accuracy,.766);
const x = features(1.15,.95);
assert.equal(ensembleScore(forest.slice(0,1),x),score(forest[0],x));
assert.equal(meanVarianceRatio(20,0),.05);
assert.equal(meanVarianceRatio(20,1),1);
assert.equal(meanVarianceRatio(1,.55),1);
const {averageLoss,ensembleLoss,disagreement} = squaredLossParts([.2,.8],1);
assert(Math.abs(averageLoss-ensembleLoss-disagreement) < 1e-12);
for (const path of ['../index.html','../review-round2/ml-checks/index.html']) {
  assert((await readFile(new URL(path,import.meta.url),'utf8')).includes('forest-lab.html'),path);
}
console.log('Verified overfit, perturbation, bootstrap samples, per-node feature subsets, unseen results, variance and lesson links.');
