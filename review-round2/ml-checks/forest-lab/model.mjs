import {fitTree, trace} from '../tree-lab/model.mjs';

export const featureNames = ['x₁', 'x₂', 'sensor A', 'sensor B', 'sensor C', 'sensor D'];
export const ensembleSizes = [1, 3, 7, 15, 31];

export function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

export function features(x, y) {
  return [x, y, x + .27 * Math.sin(4 * y), y + .28 * Math.cos(4 * x),
    x + .21 * Math.sin(6 * y + .5), y + .25 * Math.sin(6 * x + 1)];
}

export function sampleIsland(size, seed, noise = .15) {
  const draw = random(seed);
  return Array.from({length: size}, (_, id) => {
    const x = 4 * draw() - 2;
    const y = 4 * draw() - 2;
    const signal = Number(x * x + y * y < 1.6 ** 2);
    const label = draw() < noise ? 1 - signal : signal;
    return {id, x: features(x, y), label};
  });
}

export function bootstrap(rows, draw) {
  return Array.from({length: rows.length}, () => rows[Math.floor(draw() * rows.length)]);
}

export function featureSubset(total, count, draw) {
  const options = Array.from({length: total}, (_, i) => i);
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(draw() * (total - i));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options.slice(0, count);
}

export function fitEnsembleMembers(rows, count, maxFeatures = rows[0].x.length,
  {maxDepth = 16, minLeaf = 1, bootstrapSeed = 916, featureSeed = 1703} = {}) {
  const bagDraw = random(bootstrapSeed);
  return Array.from({length: count}, (_, i) => {
    const sample = bootstrap(rows, bagDraw);
    const featureDraw = random(featureSeed + 997 * i);
    const chooseFeatures = maxFeatures < rows[0].x.length
      ? total => featureSubset(total, maxFeatures, featureDraw) : undefined;
    return {sample, tree: fitTree(sample, {maxDepth, minLeaf, chooseFeatures})};
  });
}

export function fitEnsemble(rows, count, maxFeatures = rows[0].x.length) {
  return fitEnsembleMembers(rows, count, maxFeatures).map(({tree}) => tree);
}

export function score(tree, x) {
  return trace(tree, x).leaf.probability;
}

export function ensembleScore(trees, x) {
  return trees.reduce((sum, tree) => sum + score(tree, x), 0) / trees.length;
}

export function metrics(rows, estimate) {
  let correct = 0;
  let squared = 0;
  for (const row of rows) {
    const p = estimate(row.x);
    correct += Number(Number(p > .5) === row.label);
    squared += (p - row.label) ** 2;
  }
  return {accuracy: correct / rows.length, squared: squared / rows.length};
}

export function meanVarianceRatio(count, correlation) {
  return correlation + (1 - correlation) / count;
}

export function squaredLossParts(scores, label) {
  const mean = scores.reduce((sum, p) => sum + p, 0) / scores.length;
  const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;
  return {mean, ensembleLoss: (mean - label) ** 2,
    averageLoss: average(scores.map(p => (p - label) ** 2)),
    disagreement: average(scores.map(p => (p - mean) ** 2))};
}
