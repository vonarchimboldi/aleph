import {crossValidate, developmentRows, finalComparison, foldResult, methods, splitFold, strengths} from './model.mjs';
import {cvChart, geometryChart, weightChart} from './charts.mjs';

const $ = id => document.getElementById(id);
const show = id => { $(id).hidden = false; };
const format = value => value.toFixed(3);
const name = method => method === 'ridge' ? 'Ridge' : 'Lasso';

function element(tag, content) {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
}

function fillTable(id, rows) {
  $(id).replaceChildren(...rows.map(([label, ...values]) => {
    const row = document.createElement('tr');
    const heading = element('th', label);
    heading.scope = 'row';
    row.append(heading, ...values.map(value => element('td', value)));
    return row;
  }));
}

function ask(id, prompt, choices, correct, buttonText, explanation, run) {
  const form = document.createElement('form');
  const fieldset = document.createElement('fieldset');
  fieldset.append(element('legend', prompt));
  choices.forEach((choice, index) => {
    const label = element('label', choice);
    label.className = 'choice';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = id;
    input.value = index;
    input.required = true;
    label.prepend(input);
    fieldset.append(label);
  });
  const button = element('button', buttonText);
  const answer = document.createElement('p');
  answer.className = 'answer';
  answer.setAttribute('role', 'status');
  answer.hidden = true;
  fieldset.append(button, answer);
  form.append(fieldset);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const guess = Number(new FormData(form).get(id));
    answer.textContent = (guess === correct ? 'Correct. ' : 'Try this explanation. ') + explanation;
    answer.hidden = false;
    run?.();
  });
  $(id).replaceChildren(form);
}

const rows = developmentRows();
const exampleFold = splitFold(rows, 0);
const fits = new Map();
function exampleFit(method, lambda) {
  const key = lambda === 0 ? 'ordinary' : method + lambda;
  if (!fits.has(key)) fits.set(key, foldResult(exampleFold, method, lambda));
  return fits.get(key);
}

ask('fit-question', 'If a penalty makes it harder to fit the training rows, could it still improve predictions on the 22 held-out rows?',
  ['Yes, held-out log loss could fall', 'No, both losses must move in the same direction'],
  0, 'Fit all three models',
  'A chance pattern can help on the rows that created it. Giving that pattern less weight can help on a new batch.', () => {
    fillTable('first-losses', [
      ['Unpenalized', exampleFit('ridge', 0)],
      ...methods.map(method => [name(method) + ' at λ = 0.04', exampleFit(method, .04)])
    ].map(([label, fit]) => [label, format(fit.trainLoss), format(fit.validationLoss)]));
    show('fit-result');
  });

function drawWeights() {
  const method = $('weights-method').value;
  const lambda = Number($('weights-strength').value);
  const baseline = exampleFit('ridge', 0).model.weights;
  const fit = exampleFit(method, lambda);
  const weights = fit.model.weights;
  const zeros = weights.filter(weight => weight === 0).length;
  $('weight-summary').textContent = name(method) + ' at λ = ' + lambda + ' gives ' + zeros + ' of ' + weights.length +
    ' weights exactly zero. Training log loss ' + format(fit.trainLoss) +
    '. Validation log loss ' + format(fit.validationLoss) + '.';
  weightChart($('weights-chart'), baseline, weights);
  fillTable('weights-table', weights.map((weight, index) => [index + 1,
    index < 2 ? 'Signal' : 'Noise', format(baseline[index]), format(weight)]));
}
$('weights-strength').replaceChildren(...strengths.map(lambda => {
  const option = element('option', lambda);
  option.value = lambda;
  return option;
}));
$('weights-strength').value = '0.04';
$('weights-method').addEventListener('change', drawWeights);
$('weights-strength').addEventListener('change', drawWeights);
ask('weights-question', 'Can charging for a weight make it exactly zero, or only make it smaller?',
  ['Both methods can only shrink weights', 'Lasso can set weights to zero while ridge typically shrinks them'],
  1, 'Fit and inspect the weights',
  'Compare the same fold and starting λ. A small orange bar is a noise feature the model uses. A mark on the zero line can mean the feature has dropped out.', () => {
    drawWeights();
    show('weights-result');
  });

function drawGeometry() {
  const lambda = Number($('geometry-strength').value);
  $('geometry-lambda').textContent = format(lambda);
  for (const method of methods) {
    const [w1, w2] = geometryChart($(method + '-chart'), method, lambda);
    const radius = method === 'ridge' ? Math.hypot(w1, w2) : Math.abs(w1) + Math.abs(w2);
    $(method + '-point').textContent = 'Fit at (w₁, w₂) = (' + format(w1) + ', ' + format(w2) +
      '). Budget ' + format(radius) + '.';
  }
}
$('geometry-strength').addEventListener('input', drawGeometry);
ask('geometry-question', 'Which budget shape has corners where one weight is exactly zero?',
  ['The circle', 'The diamond'],
  1, 'Draw the two fits',
  'On each axis, the diamond takes a sharp turn. Look for the best loss contour that reaches one of these turns.', () => {
    drawGeometry();
    show('geometry-result');
  });
ask('slope-question', 'If λ = 0.08, does a tiny positive move from zero pay for itself under lasso?',
  ['Yes, saving some training loss is enough', 'No, the penalty grows faster than the loss falls'],
  1, 'Compare the slopes',
  'To first order, the loss falls by 0.05 per unit to the right and the penalty rises by 0.08. The move makes the total objective worse.', () => show('slope-result'));

function showCopy() {
  const w1 = Number($('copy-share').value);
  const w2 = 2 - w1;
  $('copy-weight').textContent = w1.toFixed(1);
  $('copy-cost').textContent = 'Weights (' + w1.toFixed(1) + ', ' + w2.toFixed(1) + '). ' +
    'Ridge total before multiplying by λ/2 = ' + (w1 ** 2 + w2 ** 2).toFixed(2) +
    '. Lasso total before multiplying by λ = ' + (Math.abs(w1) + Math.abs(w2)).toFixed(2) + '.';
}
$('copy-share').addEventListener('input', showCopy);
ask('copies-question', 'For these three pairs, when is the penalty smallest?',
  ['Ridge prefers (1, 1); lasso ties all three', 'Lasso prefers (1, 1); ridge ties all three', 'Both prefer (2, 0)'],
  0, 'Compare the costs',
  'Compare the sums of squares (4, 2.5, 2) with the sums of absolute values (2, 2, 2). Drag the share to check the splits between them.', () => {
    showCopy();
    show('copies-result');
  });

let results;
ask('cv-question', 'Which number should decide the penalty strength?',
  ['Lowest mean training log loss', 'Lowest mean validation log loss', 'Lowest loss on the final test set'],
  1, 'Run five-fold cross-validation',
  'Each validation score uses rows that the current fit did not train on. The mean across folds makes the comparison less dependent on one split.', () => {
    results ??= crossValidate(rows);
    const best = results.reduce((a, b) => b.validationLoss < a.validationLoss ? b : a);
    const grouped = methods.map(method => results.filter(entry => entry.method === method));
    fillTable('cv-table', strengths.map((lambda, index) => [lambda,
      ...grouped.flatMap(group => [format(group[index].trainLoss), format(group[index].validationLoss)])]));
    const bestColumn = best.method === 'ridge' ? 2 : 4;
    $('cv-table').rows[strengths.indexOf(best.lambda)].cells[bestColumn].classList.add('best');
    cvChart($('cv-chart'), results);
    show('cv-result');
    ask('pick-question', 'Which row and method would you carry forward from the table?',
      ['Unpenalized at λ = 0', 'Ridge at λ = 0.04', 'Lasso at λ = 0.04', 'Lasso at λ = 1'],
      2, 'Lock the winner and open the test set',
      'Lasso at λ = 0.04 has the lowest mean validation loss in this run. Refit it on all 110 development rows, then score it and the baseline on the same 400 new rows.', () => {
        const {baseline, chosen} = finalComparison(rows, best);
        $('selected-setting').textContent = 'Selection fixed by cross-validation. ' + name(best.method) + ' at λ = ' + best.lambda + '.';
        fillTable('test-table', [['Unpenalized', baseline], [name(best.method), chosen]]
          .map(([label, result]) => [label, format(result.loss), (100 * result.accuracy).toFixed(1) + '%']));
        show('sealed-result');
      });
  });

ask('practice-zero', 'At a candidate fit, the loss slope for a zero weight is +0.03, with the other weights held fixed. Can λ = 0.05 lasso keep it at zero?',
  ['Yes, even the better direction saves less loss than it costs', 'No, any positive loss slope forces a move', 'Only when the label is positive'],
  0, 'Check the slope',
  'Moving left saves about 0.03 per unit, and the penalty costs 0.05 per unit. Zero can be optimal along this coordinate. With ridge, the smooth penalty has zero slope at zero.');
ask('practice-scale', 'The same distance is supplied in meters or centimeters. With raw inputs and the same λ, which representation makes a given score change cheaper to produce?',
  ['Meters', 'Centimeters', 'The two costs are equal'],
  1, 'Check the units',
  'In centimeters the numerical reading is 100 times as large. A coefficient 100 times smaller produces the same score change. Center and scale using the training rows to remove this unit effect.');
ask('practice-many', 'Twenty correlated readings each carry a little signal. Which model might be worth trying first if you expect many small effects?',
  ['Ridge, then check with validation', 'Lasso, because exactly one sensor must matter', 'Unpenalized, because weaker training fit always means worse predictions'],
  0, 'Check the trade-off',
  'Ridge can keep a collection of small weights. Lasso is a useful comparison when you want a smaller set of features or expect that only a few matter. Check both on held-out data.');
