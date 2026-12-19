export const splitRows = [
  [-3, 0], [-2, 0], [-1, 1], [-0.5, 0], [0.5, 1], [1, 1], [2, 1], [3, 0]
].map(([x, label]) => ({x: [x], label}));

export const xorRows = [[-1, -1], [-1, 1], [1, -1], [1, 1]]
  .map(x => ({x, label: Number(x[0] * x[1] < 0)}));

export const depths = [1, 3, 6, 12];
export const leafSizes = [1, 4, 10];

export function impurity(positive, total, criterion = 'gini') {
  if (positive === 0 || positive === total) return 0;
  const p = positive / total;
  if (criterion === 'entropy') return -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
  return 2 * p * (1 - p);
}

function splitStats(feature, threshold, left, right, leftPositive, rightPositive, criterion) {
  const leftImpurity = impurity(leftPositive, left, criterion);
  const rightImpurity = impurity(rightPositive, right, criterion);
  const weighted = (left * leftImpurity + right * rightImpurity) / (left + right);
  return {feature, threshold, left, right, leftPositive, rightPositive, leftImpurity, rightImpurity, weighted,
    gain: impurity(leftPositive + rightPositive, left + right, criterion) - weighted};
}

export function rankSplits(rows, minLeaf = 1, criterion = 'gini', features = rows[0].x.keys()) {
  const totalPositive = rows.reduce((sum, row) => sum + row.label, 0);
  const candidates = [];
  for (const feature of features) {
    const ordered = rows.toSorted((a, b) => a.x[feature] - b.x[feature]);
    let leftPositive = 0;
    for (let i = 1; i < ordered.length; i++) {
      leftPositive += ordered[i - 1].label;
      const lower = ordered[i - 1].x[feature];
      const higher = ordered[i].x[feature];
      if (lower === higher || i < minLeaf || ordered.length - i < minLeaf) continue;
      const threshold = lower + (higher - lower) / 2;
      candidates.push(splitStats(feature, threshold, i, ordered.length - i, leftPositive, totalPositive - leftPositive, criterion));
    }
  }
  // Treat tiny rounding differences as ties, with feature then threshold deciding.
  return candidates.sort((a, b) => Math.abs(a.weighted - b.weighted) > 1e-12
    ? a.weighted - b.weighted : a.feature - b.feature || a.threshold - b.threshold);
}

export function fitTree(rows, {maxDepth = 6, minLeaf = 1, criterion = 'gini', allowZeroGain = false, chooseFeatures} = {}) {
  function fit(group, depth) {
    const count = group.length;
    const positive = group.reduce((sum, row) => sum + row.label, 0);
    const node = {count, positive, probability: positive / count, depth};
    if (!positive || positive === count || depth >= maxDepth || count < 2 * minLeaf) return node;
    const features = chooseFeatures?.(group[0].x.length);
    const [split] = rankSplits(group, minLeaf, criterion, features);
    if (!split || (!allowZeroGain && split.gain <= 1e-12)) return node;
    const {feature, threshold} = split;
    return {...node, feature, threshold, gain: split.gain, ...(features ? {features} : {}),
      left: fit(group.filter(row => row.x[feature] <= threshold), depth + 1),
      right: fit(group.filter(row => row.x[feature] > threshold), depth + 1)};
  }
  return fit(rows, 0);
}

export function trace(tree, x) {
  const steps = [];
  let leaf = tree;
  while (leaf.left) {
    const left = x[leaf.feature] <= leaf.threshold;
    steps.push({feature: leaf.feature, threshold: leaf.threshold, left});
    leaf = left ? leaf.left : leaf.right;
  }
  return {leaf, steps};
}

export function predict(tree, x) {
  return Number(trace(tree, x).leaf.probability > 0.5);
}

export function accuracy(tree, rows) {
  return rows.filter(row => predict(tree, row.x) === row.label).length / rows.length;
}

export function shape(tree) {
  if (!tree.left) return {leaves: 1, depth: tree.depth};
  const left = shape(tree.left);
  const right = shape(tree.right);
  return {leaves: left.leaves + right.leaves, depth: Math.max(left.depth, right.depth)};
}

export function diskRows(size, seed, noise = 0.12) {
  let state = seed >>> 0;
  function uniform() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 2 ** 32;
  }
  return Array.from({length: size}, (_, id) => {
    const x = [uniform() * 4 - 2, uniform() * 4 - 2];
    const clean = Number(x[0] ** 2 + x[1] ** 2 < 1.6 ** 2);
    return {x, label: uniform() < noise ? 1 - clean : clean, id};
  });
}

export function stratifiedFolds(rows, k = 5) {
  const groups = Array.from({length: k}, () => []);
  for (const label of [0, 1]) {
    const subset = rows.filter(row => row.label === label);
    subset.forEach((row, i) => groups[i % k].push(row));
  }
  return groups;
}

export function evaluateGrid(development) {
  const folds = stratifiedFolds(development);
  const candidates = depths.flatMap(maxDepth => leafSizes.map(minLeaf => {
    const params = {maxDepth, minLeaf};
    const scores = folds.map((validation, i) => {
      const training = folds.filter((_, j) => j !== i).flat();
      const tree = fitTree(training, params);
      return {training: accuracy(tree, training), validation: accuracy(tree, validation)};
    });
    const mean = name => scores.reduce((sum, score) => sum + score[name], 0) / scores.length;
    return {params, scores, training: mean('training'), validation: mean('validation')};
  }));
  const sorted = candidates.toSorted((a, b) => b.validation - a.validation ||
    a.params.maxDepth - b.params.maxDepth || b.params.minLeaf - a.params.minLeaf);
  return {candidates, winner: sorted[0], folds};
}
