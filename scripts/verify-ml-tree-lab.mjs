import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {accuracy, diskRows, evaluateGrid, fitTree, impurity, rankSplits, shape, splitRows, trace, xorRows}
  from '../review-round2/ml-checks/tree-lab/model.mjs';

const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-12, actual + ' ≠ ' + expected);
close(impurity(4, 8), .5);
close(impurity(4, 8, 'entropy'), 1);
close(impurity(2, 2, 'entropy'), 0);
const candidates = rankSplits(splitRows);
assert.equal(candidates.length, 7);
close(candidates[0].threshold, -1.5);
close(candidates[0].weighted, 1 / 3);
close(candidates.find(row => row.threshold === 0).weighted, 3 / 8);
close(candidates.find(row => row.threshold === 2.5).weighted, 3 / 7);
assert.equal(rankSplits(splitRows, 4).length, 1);
assert.equal(rankSplits([{x:[1], label:0},{x:[1],label:1}]).length, 0);
const leaf = trace(fitTree(splitRows, {maxDepth: 1}), [1.8]).leaf;
assert.equal(leaf.positive, 4);
assert.equal(leaf.count, 6);
assert.equal(trace(fitTree(splitRows, {maxDepth: 1}), [-1.5]).leaf.probability, 0);
assert.equal(accuracy(fitTree(xorRows, {maxDepth: 2}), xorRows), .5);
assert.equal(accuracy(fitTree(xorRows, {maxDepth: 2, allowZeroGain: true}), xorRows), 1);
assert.equal(shape(fitTree(xorRows, {maxDepth: 1, allowZeroGain: true})).leaves, 2);

const rows = diskRows(300, 944);
const test = rows.slice(0, 60);
const development = rows.slice(60);
const {winner, candidates: grid, folds} = evaluateGrid(development);
assert.equal(grid.length, 12);
assert.deepEqual(winner.params, {maxDepth: 6, minLeaf: 10});
assert.equal(folds.length, 5);
assert.deepEqual(folds.flat().map(row => row.id).sort((a,b) => a-b), development.map(row => row.id));
for (const fold of folds) {
  assert(fold.every(row => !test.some(other => other.id === row.id)));
  assert(Math.abs(fold.filter(row => row.label).length / fold.length - .5) < .12);
}
const deep = grid.find(c => c.params.maxDepth === 12 && c.params.minLeaf === 1);
assert(deep.training > winner.training && deep.validation < winner.validation);
const fit = fitTree(development, winner.params);
close(accuracy(fit, test), .85);
function checkLimits(tree) {
  assert(tree.depth <= winner.params.maxDepth);
  if (tree.left) {
    checkLimits(tree.left);
    checkLimits(tree.right);
  } else assert(tree.count >= winner.params.minLeaf);
}
checkLimits(fit);
for (const path of ['../index.html','../review-round2/ml-checks/index.html']) {
  assert((await readFile(new URL(path, import.meta.url), 'utf8')).includes('tree-lab.html'), path);
}
console.log('Verified weighted Gini, leaf scores, XOR, tree limits, fold separation, the grid result and both lesson listings.');
