import {fitTree, impurity, rankSplits, shape, trace} from '../tree-lab/model.mjs';
import {bootstrap, ensembleScore, ensembleSizes, featureNames, features, fitEnsemble, fitEnsembleMembers, meanVarianceRatio,
  metrics, random, sampleIsland, score, squaredLossParts} from './model.mjs';

const $ = id => document.getElementById(id);
const text = (id, value) => { $(id).textContent = value; };
const show = id => { $(id).hidden = false; };
const percent = (value, digits = 1) => (100 * value).toFixed(digits) + '%';
const ink = '#18332f';
const green = '#17685c';
const purple = '#564087';

function element(tag, value) {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  return node;
}

function ask(id, prompt, choices, correct, buttonText, why, run) {
  const form = element('form');
  const fieldset = element('fieldset');
  fieldset.append(element('legend', prompt));
  choices.forEach((choice, index) => {
    const label = element('label', choice);
    label.className = 'choice';
    const radio = element('input');
    radio.type = 'radio';
    radio.name = id;
    radio.value = index;
    radio.required = true;
    label.prepend(radio);
    fieldset.append(label);
  });
  const answer = element('p');
  answer.className = 'answer';
  answer.setAttribute('role', 'status');
  answer.hidden = true;
  fieldset.append(element('button', buttonText), answer);
  form.append(fieldset);
  form.onsubmit = event => {
    event.preventDefault();
    const selected = Number(new FormData(form).get(id));
    answer.textContent = (selected === correct ? 'Yes. ' : 'Look at the result. ') + why;
    answer.hidden = false;
    run?.();
  };
  $(id).append(form);
}

function xy(canvas) {
  const left = 42, right = canvas.width - 16, top = 15, bottom = canvas.height - 43;
  return {left, right, top, bottom, width: right - left, height: bottom - top,
    px: x => left + (x + 2) * (right - left) / 4, py: y => bottom - (y + 2) * (bottom - top) / 4};
}
function line(ctx, x, y, a, b, color, dash = []) {
  ctx.beginPath();
  ctx.setLineDash(dash);
  ctx.strokeStyle = color;
  ctx.moveTo(x,y);
  ctx.lineTo(a,b);
  ctx.stroke();
  ctx.setLineDash([]);
}
function point(ctx, x, y, positive) {
  ctx.beginPath();
  if (positive) {
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x + 4, y);
    ctx.lineTo(x, y + 4);
    ctx.lineTo(x - 4, y);
    ctx.closePath();
  } else ctx.arc(x, y, 3, 0, 2 * Math.PI);
  ctx.fillStyle = positive ? '#135d4b' : '#a34d2d';
  ctx.fill();
}

const resolution = 63;
const mapFeatures = Array.from({length: resolution}, (_, row) => Array.from({length: resolution},
  (_, col) => features(-2 + (col + .5) * 4 / resolution, 2 - (row + .5) * 4 / resolution)));
const palettes = ['#edaf8e','#f4c4a8','#fae4d6','#f5f2e6','#dcf0e3','#b4dfc7','#86c5a7'];

function map(id, estimate, examples, highlight = null) {
  const canvas = $(id);
  const ctx = canvas.getContext('2d');
  const {left, top, right, bottom, width, height, px, py} = xy(canvas);
  const cellW = width / resolution, cellH = height / resolution;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  mapFeatures.forEach((row, i) => row.forEach((x, j) => {
    ctx.fillStyle = palettes[Math.min(6, Math.floor(estimate(x) * 7))];
    ctx.fillRect(left + j * cellW, top + i * cellH, cellW + .3, cellH + .3);
  }));
  ctx.beginPath();
  ctx.ellipse(px(0), py(0), width * .4, height * .4, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#425d54';
  ctx.setLineDash([6,4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = ink;
  ctx.strokeRect(left,top,width,height);
  ctx.font = '16px system-ui';
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  for (const n of [-2,-1,0,1,2]) {
    ctx.fillText(n,px(n),bottom + 18);
    if (n > -2 && n < 2) ctx.fillText(n,left - 14,py(n) + 5);
  }
  ctx.fillText('x₁', (left + right) / 2, bottom + 37);
  ctx.fillText('x₂', left - 16, top + 5);
  examples.forEach(({x,label}) => point(ctx,px(x[0]),py(x[1]),label));
  if (highlight) {
    ctx.beginPath();
    ctx.arc(px(highlight[0]),py(highlight[1]),8,0,Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = purple;
    ctx.stroke();
    ctx.lineWidth = 1;
  }
}

const training = sampleIsland(156, 663);
const testing = sampleIsland(1000, 7437);
const moderate = fitTree(training, {maxDepth: 4});
const deep = fitTree(training, {maxDepth: 16});
const flipped = training.map(row => row.id === 139 ? {...row, label: 1 - row.label} : row);
const changed = fitTree(flipped, {maxDepth: 16});

function fittedCaption(tree, rows) {
  const predict = x => score(tree, x);
  return 'Fitted depth ' + shape(tree).depth + ' · ' + percent(metrics(rows, predict).accuracy) +
    ' training accuracy · ' + percent(metrics(testing, predict).accuracy) + ' unseen accuracy';
}
function showTrees() {
  map('moderate', x => score(moderate, x), training);
  map('deep', x => score(deep, x), training);
  text('moderate-caption', 'Depth limit 4. ' + fittedCaption(moderate, training));
  text('deep-caption', 'Depth limit 16. ' + fittedCaption(deep, training));
  show('overfit-result');
}
ask('overfit-q', 'Which is possible when you give the tree more room to split?',
  ['Training accuracy rises while unseen accuracy falls', 'If training accuracy rises, unseen accuracy must rise too'], 0,
  'Fit both trees', 'Here the deeper tree fits all the training points and does worse on the new sample.', showTrees);

ask('flip-q', 'Flip the label of one training point and refit the deep tree. Can the very first split change?',
  ['Yes, the best split can change', 'No, only the old leaf’s score can change'], 0,
  'Flip one label and refit', 'The split search starts from scratch. The best root question can change, sending many points down different branches.', () => {
    map('deep', x => score(changed, x), flipped, training[139].x);
    text('deep-caption', 'After changing the ringed point. ' + fittedCaption(changed, flipped));
    const root = tree => featureNames[tree.feature] + ' ≤ ' + tree.threshold.toFixed(2);
    const grid = mapFeatures.flat();
    const difference = grid.filter(x => (score(deep,x) > .5) !== (score(changed,x) > .5)).length;
    text('flip-result', 'The root changed from ' + root(deep) + ' to ' + root(changed) +
      '. Class predictions changed on ' + percent(difference / grid.length, 0) + ' of the plotted grid.');
    show('flip-result');
  });

const draw = random(103);
function showDraw() {
  const rows = [...'ABCDEFGH'];
  const picked = bootstrap(rows, draw);
  const distinct = new Set(picked);
  text('draws', picked.join(' · ') + ' → ' + distinct.size + ' distinct. Missed: ' +
    (rows.filter(row => !distinct.has(row)).join(', ') || 'none') + '.');
}
$('redraw').onclick = showDraw;
ask('bootstrap-q', 'How many distinct rows can an eight-draw sample contain?',
  ['Exactly eight', 'Anywhere from one to eight', 'More than eight if a row is repeated'], 1,
  'Draw eight rows', 'One row can be drawn many times. In this draw, count the unique IDs separately from the number of draws.', () => {
    show('bootstrap-result');
    showDraw();
  });

let bagged, forest;
const chosenCount = () => Number($('members').value);
const chosenMethod = () => $('method').value === 'forest' ? forest : bagged;
function renderEnsemble() {
  const count = chosenCount();
  const chosen = chosenMethod().slice(0, count);
  const x = Number($('probe-x').value), y = Number($('probe-y').value);
  const input = features(x,y);
  const method = $('method').value === 'forest' ? 'Forest' : 'Bagging';
  const pointScores = chosen.map(tree => score(tree,input));
  const mean = ensembleScore(chosen,input);
  text('probe-x-label', x.toFixed(2));
  text('probe-y-label', y.toFixed(2));
  text('probe-result', 'First ' + Math.min(count,5) + ' member scores: ' +
    pointScores.slice(0,5).map(p => p.toFixed(2)).join(', ') + '. Mean of all ' + count + ': ' + mean.toFixed(3) +
    '. Class: ' + (mean > .5 ? 'positive.' : 'negative.'));
  text('map-caption', method + ' with ' + count + (count === 1 ? ' tree. ' : ' trees. ') +
    'Green represents higher positive scores, orange lower scores. The ring marks the probe.');
  text('bag-metrics', percent(metrics(testing, z => ensembleScore(chosen,z)).accuracy) + ' accuracy on the 1,000 unseen rows.');
  map('ensemble-map', z => ensembleScore(chosen,z), training, [x,y]);
}
for (const id of ['members','method']) $(id).onchange = renderEnsemble;
for (const id of ['probe-x','probe-y']) $(id).oninput = renderEnsemble;
$('ensemble-map').onclick = event => {
  const canvas = $('ensemble-map');
  const box = canvas.getBoundingClientRect();
  const {left, top, width, height} = xy(canvas);
  const x = (event.clientX - box.left) * canvas.width / box.width - left;
  const y = (event.clientY - box.top) * canvas.height / box.height - top;
  if (x < 0 || x > width || y < 0 || y > height) return;
  $('probe-x').value = Math.round((4 * x / width - 2) * 20) / 20;
  $('probe-y').value = Math.round((2 - 4 * y / height) * 20) / 20;
  renderEnsemble();
};
ask('bag-q', 'Three trees score a point 0.90, 0.49, and 0.49. What does their mean score predict?',
  ['Positive', 'Negative', 'Exactly tied'], 0, 'Average the scores and fit bagged trees',
  'The mean is about 0.627, so it predicts positive at 0.5. Two individual trees would vote negative.', () => {
    bagged ??= fitEnsemble(training, 31);
    $('method').value = 'bag';
    show('bag-result');
    renderEnsemble();
  });

function table(id, rows) {
  $(id).replaceChildren(...rows.map(values => {
    const row = element('tr');
    values.forEach((value,i) => {
      const cell = element(i ? 'td' : 'th', value);
      if (!i) cell.scope = 'row';
      row.append(cell);
    });
    return row;
  }));
}
ask('forest-q', 'When should a random forest draw a fresh subset of candidate features?',
  ['Once for the whole forest', 'Once per tree and use that list throughout', 'At each node that tries to split'], 2,
  'Fit the random forest',
  'Keep the same bootstrap rows for each paired tree. Inside the forest tree, draw a new feature subset at every node that searches for a cut.', () => {
    bagged ??= fitEnsemble(training, 31);
    forest ??= fitEnsemble(training, 31, 2);
    table('ensemble-table', ensembleSizes.map(n => [n, ...[bagged,forest].map(trees =>
      percent(metrics(testing, x => ensembleScore(trees.slice(0,n),x)).accuracy))]));
    table('root-table', forest.slice(0,5).map((tree,i) => [i+1, featureNames[bagged[i].feature] ?? 'No split',
      tree.features?.map(f => featureNames[f]).join(', ') ?? 'No split', featureNames[tree.feature] ?? 'No split']));
    show('forest-result');
    show('bag-result');
    show('method-control');
    $('method').value = 'forest';
    renderEnsemble();
    text('forest-summary', 'Read the last row, then look at the first few. With few trees, adding another can move the score either way.');
  });

function renderVariance() {
  const rho = Number($('rho').value), count = Number($('tree-count').value);
  const ratio = meanVarianceRatio(count, rho);
  text('rho-label', rho.toFixed(2));
  text('count-label', count);
  text('variance-number', 'Variance of the average is ' + percent(ratio,2) +
    ' of one tree’s variance. As the number of trees grows, it approaches ' + percent(rho,0) + '.');
  const canvas = $('variance-plot');
  const ctx = canvas.getContext('2d');
  const left = 70, right = canvas.width - 24, top = 20, bottom = canvas.height - 54;
  const px = n => left + (n - 1) * (right - left) / 99;
  const py = p => bottom - p * (bottom - top);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = ink;
  ctx.font = '17px system-ui';
  ctx.textAlign = 'right';
  for (const p of [0,.25,.5,.75,1]) {
    line(ctx,left,py(p),right,py(p),'#cbdacf');
    ctx.fillText(percent(p,0),left-9,py(p)+5);
  }
  ctx.textAlign = 'center';
  for (const n of [1,20,40,60,80,100]) ctx.fillText(n,px(n),bottom+22);
  ctx.fillText('Trees averaged',(left+right)/2,bottom+44);
  for (const [r,color,dash] of [[0,'#74877e',[5,4]],[rho,green,[]]]) {
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.setLineDash(dash);
    ctx.moveTo(px(1),py(1));
    for (let n = 2; n <= 100; n++) ctx.lineTo(px(n),py(meanVarianceRatio(n,r)));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.lineWidth = 1;
  ctx.fillStyle = purple;
  ctx.beginPath();
  ctx.arc(px(count),py(ratio),5,0,Math.PI*2);
  ctx.fill();
}
$('rho').oninput = renderVariance;
$('tree-count').oninput = renderVariance;
ask('variance-q', 'Twenty trees tend to be too high or too low together. Will they average out as well as twenty independent scores?',
  ['Yes, the tree count alone decides', 'No, shared fluctuations survive the average'], 1,
  'Plot the variance of the average', 'The curve stays higher when the fluctuations are correlated.', () => {
    show('variance-result');
    renderVariance();
  });

ask('check-duplicates', 'Make 50 identical deterministic trees using exactly the same data and features. What does their average predict?',
  ['The same score as one tree', 'A score closer to the true probability'], 0,
  'Check identical trees', 'Identical predictions have no disagreement to average out.');
ask('check-rho', 'Four tree scores have the same variance and no pairwise correlation. What fraction of one tree’s variance does their average have?',
  ['1/16', '1/4', '1'], 1, 'Check the variance',
  'There are four variance terms, no covariance terms, and a division by 4². That gives 1/4.');
ask('check-bias', 'At a genuinely positive point, every one of thirty trees assigns a score of 0.2. What happens when you average them?',
  ['The mean rises above 0.5', 'The mean stays at 0.2 and the class stays wrong'], 1,
  'Check the shared error', 'The ensemble is as wrong as its members here. Their common squared error is ' +
  squaredLossParts([.2,.2],1).ensembleLoss.toFixed(2) + '. Repeating the same mistake cannot cancel it.');

const procedureRows = [
  [-3,0,2,0], [-2,1,0,0], [-1,2,3,0], [0,3,1,1],
  [1,1,2,0], [2,2,0,1], [3,0,3,1], [4,3,1,1]
].map(([a,b,c,label],i)=>({id:'ABCDEFGH'[i],x:[a,b,c],label}));
const procedureNames=['x₁','x₂','x₃'];
const procedureOptions={maxDepth:2,minLeaf:2,bootstrapSeed:103,featureSeed:34};
const examplePoint=[1.5,2,1.5];
const procedureModels={
  bagging:fitEnsembleMembers(procedureRows,3,3,procedureOptions),
  forest:fitEnsembleMembers(procedureRows,3,2,procedureOptions)
};
const ids=rows=>rows.map(row=>row.id).join(' · ');
const threshold=(feature,value)=>procedureNames[feature]+' ≤ '+value;
let procedureNodes=[];
table('small-rows',procedureRows.map(row=>[row.id,...row.x,row.label]));
table('procedure-bags',procedureModels.bagging.map(({sample},i)=>[i+1,ids(sample),
  ids(procedureRows.filter(row=>!sample.includes(row)))]));

function showProcedureNode() {
  const {node,rows}=procedureNodes[Number($('procedure-node').value)];
  const prepared=$('procedure-candidates');
  if(!node.left) {
    const pure=node.positive===0||node.positive===node.count;
    const reason=pure?'All drawn rows here have the same label.':
      node.depth===2?'This node has reached the depth limit.':
      node.count<4?'This node cannot give both children at least two draws.':
      'No legal considered cut improves this node.';
    text('procedure-node-result','Leaf rows '+ids(rows)+'. '+reason+
      ' Positive fraction '+node.positive+'/'+node.count+'.');
    prepared.hidden=true;
    return;
  }
  const candidates=node.features??[0,1,2];
  const cuts=rankSplits(rows,2,'gini',candidates);
  text('procedure-node-result','Rows '+ids(rows)+'. Candidate features '+candidates.map(i=>procedureNames[i]).join(', ')+
    '. Parent Gini '+impurity(node.positive,node.count).toFixed(3)+'. Winning cut '+threshold(node.feature,node.threshold)+
    '. Weighted child Gini '+cuts[0].weighted.toFixed(3)+'.');
  table('procedure-cut-table',cuts.map(cut=>[threshold(cut.feature,cut.threshold),
    ids(rows.filter(row=>row.x[cut.feature]<=cut.threshold)),
    ids(rows.filter(row=>row.x[cut.feature]>cut.threshold)),cut.weighted.toFixed(3)]));
  prepared.hidden=false;
}

function updateProcedureTree() {
  const practice=procedureModels[$('procedure-method').value][Number($('procedure-tree').value)];
  procedureNodes=[];
  function collect(node,rows,label) {
    procedureNodes.push({node,rows,label});
    if(!node.left) return;
    collect(node.left,rows.filter(row=>row.x[node.feature]<=node.threshold),label+' → left');
    collect(node.right,rows.filter(row=>row.x[node.feature]>node.threshold),label+' → right');
  }
  collect(practice.tree,practice.sample,'Root');
  $('procedure-node').replaceChildren(...procedureNodes.map(({label},i)=>new Option(label,i)));
  showProcedureNode();
  if(!$('procedure-vote').hidden) showProcedurePrediction();
}

function showProcedurePrediction() {
  const members=procedureModels[$('procedure-method').value];
  const routes=members.map(({tree})=>trace(tree,examplePoint));
  table('procedure-predictions',routes.map(({leaf,steps},i)=>[i+1,
    steps.map(({feature,threshold:value,left})=>threshold(feature,value)+(left?' → left':' → right')).join(' · ')||'Root leaf',
    leaf.positive+' / '+leaf.count,leaf.probability.toFixed(3)]));
  const average=ensembleScore(members.map(({tree})=>tree),examplePoint);
  const votes=routes.filter(({leaf})=>leaf.probability>.5).length;
  text('procedure-result','Mean of leaf scores '+routes.map(({leaf})=>leaf.probability.toFixed(2)).join(', ')+
    ' is '+average.toFixed(3)+', so the predicted class is '+(average>.5?'positive':'negative')+
    '. A hard vote gets '+votes+' positive and '+(members.length-votes)+' negative votes.');
  show('procedure-vote');
}

ask('procedure-question','Tree 1 draws row A twice. How should the tree use those two draws?',
  ['Count both when finding the split and computing the leaf score','Keep only one copy before fitting','Use the second copy as validation data'],0,
  'Show the samples and split search','Repeated draws give a row extra weight in the tree that drew it.',()=>{
    show('procedure-builder');
    updateProcedureTree();
  });
$('procedure-method').onchange=updateProcedureTree;
$('procedure-tree').onchange=updateProcedureTree;
$('procedure-node').onchange=showProcedureNode;
$('procedure-predict').onclick=showProcedurePrediction;
