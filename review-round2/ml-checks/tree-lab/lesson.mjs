import {accuracy, depths, diskRows, evaluateGrid, fitTree, rankSplits, shape, splitRows, trace, xorRows} from './model.mjs';

const $ = id => document.getElementById(id);
const text = (id, value) => { $(id).textContent = value; };
const show = id => { $(id).hidden = false; };
const rounded = (value, digits = 3) => Number(value.toFixed(digits)).toString().replace('-', '−');
const percent = (value, digits = 1) => (100 * value).toFixed(digits) + '%';
const ink = '#18332f';
const green = '#17685c';
const orange = '#a04b26';

function element(tag, content) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  return node;
}

function question(mount, {prompt, choices, correct, why, action, run}) {
  const form = element('form');
  const group = element('fieldset');
  group.append(element('legend', prompt));
  choices.forEach((choice, i) => {
    const label = element('label', choice);
    label.className = 'choice';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = mount;
    input.value = i;
    input.required = true;
    label.prepend(input);
    group.append(label);
  });
  const result = element('p');
  result.className = 'answer question-feedback';
  result.setAttribute('role', 'status');
  result.hidden = true;
  const submit = element('button', action);
  submit.type = 'submit';
  group.append(submit, result);
  form.append(group);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const answer = Number(new FormData(form).get(mount));
    const prefix = correct === undefined ? 'Compare with your prediction. ' :
      answer === correct ? 'Yes. ' : 'Try counting it this way. ';
    result.textContent = prefix + why;
    result.hidden = false;
    run?.();
  });
  $(mount).replaceChildren(form);
}

function setTable(id, rows) {
  $(id).replaceChildren(...rows.map(({values, winner}) => {
    const row = element('tr');
    if (winner) row.className = 'experiment-winner';
    values.forEach((value, i) => {
      const cell = element(i === 0 ? 'th' : 'td', value);
      if (i === 0) cell.scope = 'row';
      row.append(cell);
    });
    return row;
  }));
}

function line(ctx, x1, y1, x2, y2, color, dash = []) {
  ctx.beginPath();
  ctx.setLineDash(dash);
  ctx.strokeStyle = color;
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
}

function marker(ctx, x, y, label, size) {
  ctx.beginPath();
  ctx.fillStyle = label ? green : '#e8a57c';
  ctx.strokeStyle = label ? '#0d4d44' : orange;
  if (label) {
    ctx.moveTo(x, y - size);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x, y + size);
    ctx.lineTo(x - size, y);
    ctx.closePath();
  } else {
    ctx.arc(x, y, size, 0, 2 * Math.PI);
  }
  ctx.fill();
  ctx.stroke();
}

function splitPlot(chosen = null) {
  const canvas = $('split-plot');
  const ctx = canvas.getContext('2d');
  const x = value => 45 + (value + 3.5) * (canvas.width - 90) / 7;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '19px system-ui';
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  line(ctx, x(-3.5), 101, x(3.5), 101, ink);
  splitRows.forEach(row => {
    const at = x(row.x[0]);
    marker(ctx, at, 101, row.label, 7);
    ctx.fillStyle = ink;
    ctx.fillText(rounded(row.x[0]), at, 137);
  });
  for (const threshold of chosen === null ? [0, 2.5] : [chosen]) {
    const at = x(threshold);
    line(ctx, at, 51, at, 114, green, [4, 4]);
    ctx.fillStyle = green;
    ctx.fillText('x = ' + rounded(threshold), at, 40);
  }
}

const splits = rankSplits(splitRows);
const splitAt = value => splits.find(candidate => candidate.threshold === value);
splitPlot();
question('split-question', {
  prompt: 'Which cut makes the two groups less mixed overall?',
  choices: ['Cut at 0', 'Cut at 2.5', 'The cuts are tied'],
  correct: 0,
  action: 'Run both cuts',
  why: 'The cut at 0 wins. The pure group at 2.5 contains only one point, so it has little effect on the weighted result.',
  run() {
    setTable('split-table', [splitAt(0), splitAt(2.5)].map(s => ({values: [
      rounded(s.threshold), s.leftPositive + ' / ' + (s.left - s.leftPositive),
      s.rightPositive + ' / ' + (s.right - s.rightPositive), rounded(s.weighted), rounded(s.gain)
    ]})));
    show('split-result');
  }
});

$('scan-splits').onclick = () => {
  const best = splits[0];
  splitPlot(best.threshold);
  text('scan-result', 'The best of ' + splits.length + ' thresholds is x ≤ ' + rounded(best.threshold) +
    '. Left has ' + best.leftPositive + '/' + best.left + ' positive. Right has ' + best.rightPositive + '/' +
    best.right + ' positive. Weighted Gini ' + rounded(best.weighted) + ', down from 0.5.');
  show('scan-result');
  show('leaf-question');
};
question('leaf-guess', {
  prompt: 'If the tree stops here, what positive score does it give a new point x = 1.8?',
  choices: ['0', '4/6', '1, because the majority is positive'],
  correct: 1,
  action: 'Route the new point',
  why: 'It goes right. Four of the six training labels in that leaf are positive.',
  run() {
    const {leaf} = trace(fitTree(splitRows, {maxDepth: 1}), [1.8]);
    text('leaf-result', 'Positive score = ' + leaf.positive + '/' + leaf.count +
      ' ≈ ' + rounded(leaf.probability) + '. At cutoff 0.5 the tree predicts positive. At cutoff 0.75 the same leaf predicts negative.');
    show('leaf-result');
  }
});

function coordinates(canvas) {
  const left = 51, top = 23, right = canvas.width - 25, bottom = canvas.height - 51;
  return {left, top, right, bottom,
    x: value => left + (value + 2) * (right - left) / 4,
    y: value => bottom - (value + 2) * (bottom - top) / 4};
}

function regions(canvas, rows, tree, probe) {
  const ctx = canvas.getContext('2d');
  const {left, top, right, bottom, x, y} = coordinates(canvas);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  function fill(node, bounds) {
    const [xmin, xmax, ymin, ymax] = bounds;
    if (node.left) {
      const low = bounds.slice();
      const high = bounds.slice();
      low[2 * node.feature + 1] = node.threshold;
      high[2 * node.feature] = node.threshold;
      fill(node.left, low);
      fill(node.right, high);
      ctx.lineWidth = 1;
      if (node.feature === 0) line(ctx, x(node.threshold), y(ymin), x(node.threshold), y(ymax), '#879d94');
      else line(ctx, x(xmin), y(node.threshold), x(xmax), y(node.threshold), '#879d94');
      return;
    }
    ctx.fillStyle = node.probability > 0.5 ? '#d5ede0' : '#fae5d7';
    ctx.fillRect(x(xmin), y(ymax), x(xmax) - x(xmin), y(ymin) - y(ymax));
  }
  if (tree) fill(tree, [-2, 2, -2, 2]);
  ctx.strokeStyle = ink;
  ctx.strokeRect(left, top, right - left, bottom - top);
  ctx.fillStyle = ink;
  ctx.font = '19px system-ui';
  ctx.textAlign = 'center';
  for (const tick of [-2, -1, 0, 1, 2]) {
    line(ctx, x(tick), bottom, x(tick), bottom + 5, ink);
    line(ctx, left - 5, y(tick), left, y(tick), ink);
    ctx.fillText(rounded(tick), x(tick), bottom + 23);
    if (tick !== 2 && tick !== -2) ctx.fillText(rounded(tick), left - 20, y(tick) + 6);
  }
  ctx.fillText('x₁', (left + right) / 2, bottom + 44);
  ctx.fillText('x₂', left - 19, top + 7);
  for (const row of rows) marker(ctx, x(row.x[0]), y(row.x[1]), row.label, rows.length > 10 ? 4 : 8);
  if (probe) {
    const px = x(probe[0]), py = y(probe[1]);
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, 2 * Math.PI);
    ctx.strokeStyle = '#49337c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.lineWidth = 1;
  }
}

const geometryRows = diskRows(150, 304);
const regionPlot = $('region-plot');
let regionTree;
let probe = [1.3, -1.3];
regions(regionPlot, geometryRows);
function readProbe() {
  const input = [$('probe-x').valueAsNumber, $('probe-y').valueAsNumber];
  if (input.some(value => !Number.isFinite(value) || value < -2 || value > 2)) return;
  probe = input;
  drawRegion();
}
function drawRegion() {
  regions(regionPlot, geometryRows, regionTree, probe);
  const {leaf, steps} = trace(regionTree, probe);
  const path = steps.map(step => element('li', 'x' + (step.feature === 0 ? '₁' : '₂') + ' = ' +
    rounded(probe[step.feature], 5) + (step.left ? ' ≤ ' : ' > ') + rounded(step.threshold, 5) +
    ' → ' + (step.left ? 'left' : 'right')));
  $('path').replaceChildren(...path);
  const decision = leaf.probability > 0.5 ? 'positive' : 'negative';
  text('probe-result', 'Leaf: ' + leaf.positive + '/' + leaf.count + ' positive (' + percent(leaf.probability) +
    '). Predict ' + decision + (leaf.probability === .5 ? ' by this lab’s tie rule.' : '.'));
}
function fitRegion() {
  regionTree = fitTree(geometryRows, {maxDepth: Number($('depth').value), minLeaf: Number($('min-leaf').value),
    criterion: $('criterion').value});
  const {leaves, depth} = shape(regionTree);
  text('region-summary', leaves + (leaves === 1 ? ' leaf' : ' leaves') + ' · actual depth ' + depth +
    ' · ' + percent(accuracy(regionTree, geometryRows)) + ' training accuracy');
  text('region-caption', 'Green regions predict positive. Orange regions predict negative. Thin lines are local tests. The purple ring marks the point being routed.');
  drawRegion();
}
$('refit').onclick = fitRegion;
$('probe-x').addEventListener('input', readProbe);
$('probe-y').addEventListener('input', readProbe);
regionPlot.addEventListener('click', event => {
  if (!regionTree) return;
  const box = regionPlot.getBoundingClientRect();
  const {left, top, right, bottom} = coordinates(regionPlot);
  const x = (event.clientX - box.left) * regionPlot.width / box.width;
  const y = (event.clientY - box.top) * regionPlot.height / box.height;
  if (x < left || x > right || y < top || y > bottom) return;
  $('probe-x').value = (4 * (x - left) / (right - left) - 2).toFixed(2);
  $('probe-y').value = (4 * (bottom - y) / (bottom - top) - 2).toFixed(2);
  readProbe();
});
question('boundary-question', {
  prompt: 'What shape can a depth-one tree make here?',
  choices: ['A single horizontal or vertical line', 'A tilted line', 'A closed region around the island'],
  correct: 0,
  action: 'Fit a depth-one tree',
  why: 'The root asks about one coordinate, so one split creates two half-planes. Set depth to 6 and refit to see what changes.',
  run() {
    $('depth').value = '1';
    $('min-leaf').value = '1';
    $('criterion').value = 'gini';
    show('boundary-controls');
    show('boundary-explanation');
    fitRegion();
  }
});

let allowZeroGain = false;
function fitXor() {
  const tree = fitTree(xorRows, {maxDepth: 2, allowZeroGain});
  regions($('xor-plot'), xorRows, tree);
  const {leaves, depth} = shape(tree);
  text('xor-result', 'Root gain for either cut: 0 · ' + leaves + (leaves === 1 ? ' leaf' : ' leaves') +
    ' · fitted depth ' + depth + ' · ' + percent(accuracy(tree, xorRows), 0) + ' training accuracy');
  text('xor-caption', allowZeroGain ? 'The first cut makes room for a useful second cut in each half.' :
    'With positive gain required at each split, all four points land in one leaf.');
  $('xor-toggle').textContent = allowZeroGain ? 'Require positive gain again' : 'Allow a zero-gain first cut';
  $('xor-toggle').setAttribute('aria-pressed', String(allowZeroGain));
}
$('xor-toggle').onclick = () => {
  allowZeroGain = !allowZeroGain;
  fitXor();
};
question('xor-question', {
  prompt: 'Does cutting at x₁ = 0 reduce Gini at the root?',
  choices: ['Yes, both children become pure', 'Yes, only one child becomes pure', 'No, both children are still evenly mixed'],
  correct: 2,
  action: 'Try to fit XOR',
  why: 'Both children have Gini 0.5, the same as the root.',
  run() { show('xor-experiment'); fitXor(); }
});

const data = diskRows(300, 944);
const holdout = data.slice(0, 60);
const development = data.slice(60);
let grid;

function plotScores() {
  const canvas = $('cv-plot');
  const ctx = canvas.getContext('2d');
  const rows = grid.candidates.filter(row => row.params.minLeaf === Number($('cv-leaf').value));
  const left = 69, right = canvas.width - 27, top = 22, bottom = canvas.height - 52;
  const px = i => left + i * (right - left) / (depths.length - 1);
  const py = score => bottom - (score - .5) * (bottom - top) / .5;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '18px system-ui';
  ctx.fillStyle = ink;
  ctx.textAlign = 'right';
  for (const tick of [.5, .6, .7, .8, .9, 1]) {
    line(ctx, left, py(tick), right, py(tick), '#cbdacf');
    ctx.fillText(percent(tick, 0), left - 9, py(tick) + 6);
  }
  ctx.textAlign = 'center';
  depths.forEach((depth, i) => ctx.fillText(depth, px(i), bottom + 24));
  ctx.fillText('Maximum depth', (left + right) / 2, bottom + 46);
  for (const [metric, color, dash] of [['training', orange, [8, 5]], ['validation', green, []]]) {
    ctx.lineWidth = 3;
    rows.forEach((row, i) => {
      if (i) line(ctx, px(i - 1), py(rows[i - 1][metric]), px(i), py(row[metric]), color, dash);
      marker(ctx, px(i), py(row[metric]), metric === 'validation', 5);
    });
  }
  ctx.lineWidth = 1;
}
function showFold() {
  const index = Number($('cv-fold').value) - 1;
  const chips = grid.folds.map((fold, i) => {
    const chip = element('li', 'Fold ' + (i + 1) + ' · ' + (index === i ? 'validate' : 'train'));
    if (i === index) chip.className = 'validation';
    return chip;
  });
  const testChip = element('li', 'Final test · sealed');
  testChip.className = 'test';
  $('folds').replaceChildren(...chips, testChip);
  const size = grid.folds[index].length;
  text('fold-result', (development.length - size) + ' train · ' + size + ' validate · ' + holdout.length +
    ' outside CV. The selected setting scores ' + percent(grid.winner.scores[index].validation) + ' on this fold.');
}
$('cv-leaf').onchange = plotScores;
$('cv-fold').onchange = showFold;
question('cv-question', {
  prompt: 'Will the setting with the best training accuracy also win on the five validation folds?',
  choices: ['Yes, the same setting will win', 'The validation winner could be different'],
  correct: 1,
  action: 'Run five-fold grid search',
  why: 'A deeper tree can match more training labels while getting new examples wrong. Check the plotted lines and the winning row.',
  run() {
    grid ??= evaluateGrid(development);
    const {winner, candidates} = grid;
    const overfit = candidates.find(c => c.params.maxDepth === 12 && c.params.minLeaf === 1);
    text('cv-winner', 'Selected by mean validation accuracy: depth ' + winner.params.maxDepth + ', minimum leaf ' +
      winner.params.minLeaf + ' · ' + percent(winner.validation) + '.');
    setTable('cv-table', candidates.map(c => ({winner: c === winner, values: [
      c.params.maxDepth, c.params.minLeaf, percent(c.training), percent(c.validation)
    ]})));
    text('cv-explanation', 'Depth 12 with one point per leaf reaches ' + percent(overfit.training) +
      ' on its training folds and ' + percent(overfit.validation) +
      ' on validation. Compare that gap with the selected row. For equal mean validation scores, this lab picks a lower depth limit, then a larger minimum leaf size.');
    show('cv-results');
    plotScores();
    showFold();
  }
});
let tested = false;
question('test-question', {
  prompt: 'The settings are chosen. Which rows should fit the final model?',
  choices: ['Only the last training fold', 'All 240 development rows', 'All 300 rows, including the test set'],
  correct: 1,
  action: 'Refit and open the final test',
  why: 'The folds were for selecting settings. The final fit can learn from all development rows because the 60 test rows are still unseen.',
  run() {
    if (tested) return;
    tested = true;
    const final = fitTree(development, grid.winner.params);
    text('test-result', 'Final test accuracy: ' + percent(accuracy(final, holdout)) + ' on ' +
      holdout.length + ' unseen rows. One finite test sample can score higher or lower than the mean CV score.');
    show('test-result');
  }
});
question('compare-question', {
  prompt: 'What can change inside a decision tree when you add one training point and refit?',
  choices: ['Only the probability in the old leaf', 'A split can change, which can send many points to new leaves', 'One shared feature weight slides up or down'],
  correct: 1,
  action: 'Reveal the classifier comparison',
  why: 'An extra label can change which cut wins. Everything below that cut is then learned on different groups.',
  run: () => show('compare-result')
});

question('check-split', {
  prompt: 'A cut creates a pure child of size 2 and a child of size 8 with Gini 0.5. What is the weighted Gini?',
  choices: ['0.25', '0.4', '0.5'],
  correct: 1,
  action: 'Check the weighting',
  why: 'Multiply each Gini by its share of the points. (2/10) × 0 + (8/10) × 0.5 = 0.4.'
});
question('check-depth', {
  prompt: 'At depth 6, train accuracy is 92% and validation is 84%. At depth 12 they are 99% and 77%. Which depth would you carry forward?',
  choices: ['6', '12'],
  correct: 0,
  action: 'Check the choice',
  why: 'Depth 6 makes better predictions on the unseen validation rows. The training gain at depth 12 may be fitting noise.'
});
question('check-test', {
  prompt: 'You try six leaf sizes on the same final test set and keep the best. What do you need now?',
  choices: ['A fresh held-out evaluation set or a new outer evaluation protocol', 'A second score on those same test rows'],
  correct: 0,
  action: 'Check the evaluation',
  why: 'The old test results influenced the choice, so they became validation evidence. They cannot also give a clean final estimate for that choice.'
});
