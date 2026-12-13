export function sigmoid(z) {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const numerator = Math.exp(z);
  return numerator / (1 + numerator);
}

export function logit(p) {
  return Math.log(p) - Math.log1p(-p);
}

export function score(parameters, x) {
  return parameters.weights.reduce((z, weight, index) => z + weight * x[index], parameters.bias);
}

export function zero(size) {
  return {weights:Array(size).fill(0), bias:0};
}

export function meanFit(rows, parameters, penalty = 0) {
  const weights = parameters.weights.map(weight => penalty * weight);
  let totalLoss = 0;
  let bias = 0;
  for (const {x, y} of rows) {
    const raw = score(parameters, x);
    const error = sigmoid(raw) - y;
    // Writing the binary log loss in terms of the signed margin avoids taking log(0).
    const margin = (1 - 2 * y) * raw;
    totalLoss += Math.max(margin, 0) + Math.log1p(Math.exp(-Math.abs(margin)));
    bias += error / rows.length;
    for (const [index, value] of x.entries()) weights[index] += error * value / rows.length;
  }
  const loss = totalLoss / rows.length +
    penalty / 2 * parameters.weights.reduce((sum, weight) => sum + weight ** 2, 0);
  return {loss, weights, bias};
}

export function step(parameters, derivative, rate) {
  return {
    weights:parameters.weights.map((weight, index) => weight - rate * derivative.weights[index]),
    bias:parameters.bias - rate * derivative.bias
  };
}

export function fit(rows, initial, penalty = 0, budget = 5000) {
  let parameters = initial;
  let derivative = meanFit(rows, parameters, penalty);
  const losses = [derivative.loss];
  let converged = false;
  for (let iteration = 0; iteration < budget; iteration++) {
    const magnitude = Math.hypot(derivative.bias, ...derivative.weights);
    if (magnitude < 1e-6) {
      converged = true;
      break;
    }
    // Use a smaller learning rate if the trial step fails to lower the objective.
    let rate = 2;
    let trial = step(parameters, derivative, rate);
    let next = meanFit(rows, trial, penalty);
    while (next.loss >= derivative.loss && rate > 1e-7) {
      rate /= 2;
      trial = step(parameters, derivative, rate);
      next = meanFit(rows, trial, penalty);
    }
    if (next.loss >= derivative.loss) break;
    parameters = trial;
    derivative = next;
    losses.push(derivative.loss);
  }
  return {parameters, losses, converged};
}

export function trainScale(rows) {
  const size = rows[0].x.length;
  const means = Array.from({length:size}, (_, j) => rows.reduce((sum, row) => sum + row.x[j], 0) / rows.length);
  const deviations = means.map((mean, j) => Math.sqrt(rows.reduce((sum, row) =>
    sum + (row.x[j] - mean) ** 2, 0) / rows.length) || 1);
  return {means, deviations};
}

export function transform({means,deviations}, x) {
  return x.map((value, j) => (value - means[j]) / deviations[j]);
}

export function inOriginalUnits(parameters, {means,deviations}) {
  const weights = parameters.weights.map((weight, j) => weight / deviations[j]);
  const bias = weights.reduce((value, weight, j) => value - weight * means[j], parameters.bias);
  return {weights, bias};
}

export function confusion(rows, predict, threshold = 0.5) {
  const counts = {tp:0, tn:0, fp:0, fn:0};
  for (const row of rows) {
    const positive = predict(row.x) >= threshold;
    if (row.y === 1) counts[positive ? "tp" : "fn"]++;
    else counts[positive ? "fp" : "tn"]++;
  }
  return counts;
}

export const xorRows = [[-1,-1],[-1,1],[1,-1],[1,1]].map(x => ({
  x, y:Number(x[0] * x[1] < 0)
}));

export function xorFeatures([x1,x2], useProduct) {
  return useProduct ? [x1,x2,x1*x2] : [x1,x2];
}
