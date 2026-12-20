import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {meanFit, sigmoid, transform} from '../review-round2/ml-checks/logistic-lab/model.mjs';
import {crossValidate, developmentRows, finalComparison, fit, foldResult, geometryLoss, geometryPoint,
  methods, splitFold, strengths} from '../review-round2/ml-checks/regularization-lab/model.mjs';

const near = (actual, expected, tolerance = 1e-6) => assert(Math.abs(actual - expected) < tolerance,
  'Expected ' + actual + ' to be within ' + tolerance + ' of ' + expected);
const rows = developmentRows();
assert.equal(rows.length, 110);
assert.equal(rows[0].x.length, 14);
const heldOut = new Set();
for (let index = 0; index < 5; index++) {
  const {training, validation} = splitFold(rows, index);
  assert.equal(training.length, 88);
  assert.equal(validation.length, 22);
  for (const row of validation) {
    assert(!training.includes(row) && !heldOut.has(row));
    heldOut.add(row);
  }
}
assert.equal(heldOut.size, rows.length);

const fold = splitFold(rows, 0);
const baseline = foldResult(fold, 'ridge', 0);
assert.deepEqual(baseline, foldResult(fold, 'lasso', 0));
for (const method of methods) {
  const result = foldResult(fold, method, .04);
  assert(result.trainLoss > baseline.trainLoss);
  assert(result.validationLoss < baseline.validationLoss);
  const model = result.model;
  const standardized = fold.training.map(({x, y}) => ({x: transform(model.scale, x), y}));
  const slope = meanFit(standardized, model);
  near(slope.bias, 0);
  model.weights.forEach((weight, index) => {
    if (method === 'ridge') near(slope.weights[index] + .04 * weight, 0);
    else if (weight === 0) assert(Math.abs(slope.weights[index]) <= .04 + 1e-6);
    else near(slope.weights[index] + .04 * Math.sign(weight), 0);
  });
}
const lasso = fit(fold.training, 'lasso', .04);
assert(lasso.weights.slice(0, 2).every(weight => weight !== 0));
assert(lasso.weights.slice(2).some(weight => weight === 0));
const interceptOnly = fit([{x:[0],y:1}, {x:[0],y:1}, {x:[0],y:1}, {x:[0],y:0}], 'lasso', 1);
assert.equal(interceptOnly.weights[0], 0);
near(sigmoid(interceptOnly.bias), .75);

const ridgePoint = geometryPoint('ridge', .08);
const lassoPoint = geometryPoint('lasso', .08);
assert(ridgePoint[1] > 0 && lassoPoint[1] === 0);
near(sigmoid(lassoPoint[0]), .74);
assert(geometryPoint('lasso', .005).every(weight => weight > 0));
assert.deepEqual(geometryPoint('lasso', .215), [0, 0]);
for (const method of methods) {
  const point = geometryPoint(method, .08);
  const budget = ([x, y]) => method === 'ridge' ? Math.hypot(x, y) : Math.abs(x) + Math.abs(y);
  for (let i = -30; i <= 30; i++) {
    for (let j = -30; j <= 30; j++) {
      const candidate = [i / 20, j / 20];
      if (budget(candidate) <= budget(point)) assert(geometryLoss(candidate) >= geometryLoss(point) - 1e-10);
    }
  }
}

const results = crossValidate(rows);
assert.equal(results.length, strengths.length * methods.length);
const winner = results.reduce((a, b) => b.validationLoss < a.validationLoss ? b : a);
assert.equal(winner.method, 'lasso');
assert.equal(winner.lambda, .04);
assert(results.filter(result => result.lambda === 1).every(result => result.validationLoss > winner.validationLoss));
const test = finalComparison(rows, winner);
assert(test.chosen.loss < test.baseline.loss);
assert(test.chosen.accuracy > test.baseline.accuracy);

for (const nav of ['../index.html', '../reports/index.html', '../review-round2/ml-checks/index.html']) {
  assert((await readFile(new URL(nav, import.meta.url), 'utf8')).includes('regularization-lab.html'));
}
console.log('Verified folds, optimality conditions, zero weights, geometry, model selection, held-out scores and navigation.');
