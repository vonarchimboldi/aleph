import {fit as fitSmooth, logit, meanFit, score, sigmoid, trainScale, transform, zero} from '../logistic-lab/model.mjs';

export const strengths = [0, .005, .015, .04, .08, .16, .32, 1];
export const methods = ['ridge', 'lasso'];

function sample(count, seed) {
  const rows = [];
  function draw() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < count; i++) {
    const x = Array.from({length: 14}, () => Math.sqrt(3) * (2 * draw() - 1));
    const y = Number(draw() < sigmoid(-.35 + 1.65 * x[0] - 1.15 * x[1]));
    rows.push({x, y});
  }
  return rows;
}

export function developmentRows() {
  return sample(110, 20261220);
}

function shrink(value, threshold) {
  return Math.abs(value) <= threshold ? 0 : Math.sign(value) * (Math.abs(value) - threshold);
}

export function fit(rows, method, lambda) {
  const scale = trainScale(rows);
  const scaled = rows.map(({x, y}) => ({x: transform(scale, x), y}));
  const initial = zero(scaled[0].x.length);
  if (method === 'ridge' || lambda === 0) {
    const {parameters, converged} = fitSmooth(scaled, initial, lambda);
    if (!converged) throw new Error('Logistic fit did not converge.');
    return {...parameters, scale};
  }
  // The trace of XᵀX/(4n), including the intercept, bounds the curvature.
  const rate = 4 / (1 + scaled[0].x.length);
  let parameters = initial;
  for (let iteration = 0; iteration < 7500; iteration++) {
    const gradient = meanFit(scaled, parameters);
    const weights = parameters.weights.map((weight, index) =>
      shrink(weight - rate * gradient.weights[index], rate * lambda));
    const bias = parameters.bias - rate * gradient.bias;
    const change = Math.max(Math.abs(parameters.bias - bias),
      ...weights.map((weight, index) => Math.abs(parameters.weights[index] - weight)));
    parameters = {weights, bias};
    if (change < 1e-7) return {...parameters, scale};
  }
  throw new Error('Lasso fit did not converge.');
}

export function evaluate(rows, model) {
  let loss = 0;
  let correct = 0;
  for (const {x, y} of rows) {
    const logOdds = score(model, transform(model.scale, x));
    const margin = (1 - 2 * y) * logOdds;
    loss += Math.max(0, margin) + Math.log1p(Math.exp(-Math.abs(margin)));
    correct += Number(Number(logOdds >= 0) === y);
  }
  return {loss: loss / rows.length, accuracy: correct / rows.length};
}

export function splitFold(rows, fold) {
  return {
    training: rows.filter((_, index) => index % 5 !== fold),
    validation: rows.filter((_, index) => index % 5 === fold)
  };
}

export function foldResult({training, validation}, method, lambda) {
  const model = fit(training, method, lambda);
  return {
    model,
    trainLoss: evaluate(training, model).loss,
    validationLoss: evaluate(validation, model).loss
  };
}

export function crossValidate(rows) {
  const folds = Array.from({length: 5}, (_, index) => splitFold(rows, index));
  const baseline = folds.map(fold => foldResult(fold, 'ridge', 0));
  return methods.flatMap(method => strengths.map(lambda => {
    const results = lambda === 0 ? baseline : folds.map(fold => foldResult(fold, method, lambda));
    return {
      method, lambda,
      trainLoss: results.reduce((total, result) => total + result.trainLoss, 0) / 5,
      validationLoss: results.reduce((total, result) => total + result.validationLoss, 0) / 5
    };
  }));
}

export function finalComparison(rows, selected) {
  const chosen = fit(rows, selected.method, selected.lambda);
  const baseline = fit(rows, 'ridge', 0);
  const test = sample(400, 912904);
  return {baseline: evaluate(test, baseline), chosen: evaluate(test, chosen)};
}

const rates = [.9, .6];

export function geometryLoss(weights) {
  const [w1, w2] = weights;
  return (Math.log1p(Math.exp(w1)) - rates[0] * w1 +
    Math.log1p(Math.exp(w2)) - rates[1] * w2) / 2;
}

export function geometryPoint(method, lambda) {
  return rates.map(p => {
    if (method === 'lasso') {
      return lambda >= (p - .5) / 2 - 1e-12 ? 0 : logit(p - 2 * lambda);
    }
    let low = 0;
    let high = logit(p);
    for (let step = 0; step < 50; step++) {
      const middle = (low + high) / 2;
      const gradient = (sigmoid(middle) - p) / 2 + lambda * middle;
      if (gradient > 0) high = middle;
      else low = middle;
    }
    return (low + high) / 2;
  });
}
