import {fromSavedIds as day10Questions} from './days-1-10-bank.mjs';

export const topics = {
  fit: 'Overfitting and underfitting',
  cv: 'Cross-validation',
  metrics: 'Classification metrics and thresholds',
  forecast: 'Forecasting losses and weights',
  perceptron: 'Perceptron updates',
  logistic: 'Logistic regression',
  svm: 'Support vector machines',
  trees: 'Decision trees',
  forests: 'Bagging and random forests',
  regularization: 'Ridge, lasso and tuning'
};

export const core = [
  {
    id:'forecast-two-denominators',topic:'forecast',skill:'Find the weight behind a percentage',
    prompt:'Store A sells 100 units and misses its forecast by 10 units. Store B sells 10 units and misses by 4. What are the mean absolute percentage error (MAPE) across stores and the weighted MAPE (WMAPE = total absolute error divided by total units), respectively?',
    choices:['25% and about 12.7%.','About 12.7% and 25%.','25% and 25%.'],
    answer:0,why:'The two error rates are 10% and 40%. Their ordinary mean is 25%. The pooled ratio is (10 + 4)/(100 + 10) = 14/110, about 12.7%. The bigger store has more weight in that ratio.',
    choiceFeedback:['','The denominator of the pooled calculation is total sales.','An equal average of store rates gives each store the same weight. The pooled ratio gives each unit of sales the same weight.'],
    repair:'Keep the error rates fixed at 10% and 40%. If B grows to 100 units, what is the new WMAPE?',
    repairAnswer:'25%. A and B now have equal sales and contribute equal weight.'
  },
  {
    id:'regularization-select-loss',topic:'regularization',skill:'Select penalty strength using held-out loss',
    prompt:'Three values of λ give the following average log losses across the same five folds. λ = 0 gives training 0.30 and validation 0.62. λ = 0.1 gives training 0.36 and validation 0.45. λ = 10 gives training 0.64 and validation 0.65. Which setting would you carry forward?',
    choices:['λ = 0, because it fits the training rows best.','λ = 0.1, because it gives the lowest validation loss.','λ = 10, because its training and validation losses are closest.'],
    answer:1,why:'λ = 0.1 gives the lowest held-out prediction loss. With λ = 0 the good training fit transfers poorly. With λ = 10 both losses are high.',
    choiceFeedback:['Training scores measure rows the model already fitted.','','A small gap can occur when the model performs poorly on both sets.'],
    repair:'When can you use the separate final test set?',
    repairAnswer:'After choosing the penalty and λ using development data, then refitting with those choices fixed.'
  },
  {
    id:'accuracy-vs-positive-detection',topic:'metrics',skill:'Identify what accuracy and F1 reward',
    prompt:'Among 100 patients, 10 have a condition. A model flags 20 patients and finds 8 of the patients with the condition. Which statement is correct? Use F1 = 2TP/(2TP + FP + FN).',
    choices:['Recall is 40%, and precision is 80%.','The model has higher accuracy than always predicting negative.','Precision is 40%, recall is 80%, and F1 is about 0.53.'],
    answer:2,why:'There are 8 true positives, 12 false positives and 2 false negatives. Precision is 8/20. Recall is 8/10. F1 is 16/(16+12+2) ≈ 0.53.',
    choiceFeedback:['Precision divides by the flagged count. Recall divides by the count with the condition.','The model has 78 true negatives and 8 true positives, giving 86% accuracy. Predicting negative every time gives 90%.',''],
    repair:'If the model flags one more patient with the condition and nobody else, what is the new F1?',
    repairAnswer:'18/(18+12+1) = 18/31, about 0.58.'
  },
  {
    id:'perceptron-one-negative-update',topic:'perceptron',skill:'Trace one update on a misclassified point',
    prompt:'A perceptron has weights (0, 1) and bias 0. The point (1, 2) has true label −1. The update on a mistake adds yx to the weights and y to the bias. What score does this point get immediately after the update?',
    choices:['−4.','−3.','+2.'],
    answer:0,why:'The original score is +2, which is a mistake. Subtract (1, 2) from the weights and 1 from the bias. The new score is (−1)×1 + (−1)×2 − 1 = −4.',
    choiceFeedback:['','The feature contributions give −3. Include the new bias of −1.','+2 is the original score, so the update still needs to be applied.'],
    repair:'If the same negative point is visited again immediately, does it trigger another standard perceptron update?',
    repairAnswer:'No. Its new score is negative, so the label is now correct.'
  },
  {
    id:'ridge-and-lasso-duplicate-features',topic:'regularization',skill:'Compare how ridge and lasso distribute equal predictive weight',
    prompt:'Two feature columns are identical. The weight pairs (2, 0) and (1, 1) give the same fitted scores. Both methods use a positive penalty strength. Which penalty gives the pair (1, 1) a strictly smaller penalty than (2, 0)?',
    choices:['Both ridge and lasso.','Ridge only.','Lasso only.'],
    answer:1,why:'Ridge squares each weight, giving penalties proportional to 2 and 4. Lasso adds the absolute weights, giving 2 for both pairs. The same predictive effect can be spread across copies without increasing the lasso penalty.',
    choiceFeedback:['The absolute weights sum to 2 for both pairs.','','The smaller sum of squares belongs to (1, 1).'],
    repair:'With the fitted scores held fixed, would lasso necessarily select one of two exactly identical features?',
    repairAnswer:'A solution using only one can be optimal. The penalty also allows a split between them, so a unique selection is not guaranteed.'
  },
  {
    id:'train-and-validation-curves',topic:'fit',skill:'Recognize what stronger fit changes on fresh rows',
    prompt:'You fit models of low, medium and high flexibility on the same training rows. Their training errors are 21%, 11%, and 2%. On the same validation split their errors are 23%, 13%, and 22%. What does this suggest?',
    choices:['Low flexibility generalizes best because training and validation errors are close.','High flexibility generalizes best because its training error is only 2%.','Medium flexibility generalizes best on this split. The high-flexibility fit shows signs of overfitting.'],
    answer:2,why:'Medium flexibility has the smallest observed validation error. The most flexible model fits more of the training detail, yet its validation error rises.',
    choiceFeedback:['The low-flexibility model has relatively high error on both sets.','A training score alone is weak evidence about unseen rows.',''],
    repair:'How would you check whether the medium model’s advantage survives a different split?',
    repairAnswer:'Compare the models on the same cross-validation folds and look at both the mean and the spread of scores.'
  },
  {
    id:'cutoff-changes-cost-not-ranking',topic:'metrics',skill:'Pick the operating point that matches the cost',
    prompt:'On validation data, cutoff A gives 2 missed positives and 13 false alerts. Cutoff B gives 4 missed positives and 4 false alerts. A miss costs 5 and a false alert costs 1. Which cutoff is cheaper, and what happens to the ROC AUC of the underlying scores when you switch cutoffs?',
    choices:['A is cheaper, and ROC AUC stays the same.','B is cheaper, and ROC AUC rises.','A is cheaper, and ROC AUC falls.'],
    answer:0,why:'A costs 2×5 + 13 = 23. B costs 4×5 + 4 = 24. Switching cutoffs changes hard predictions and chooses another point on the ROC curve. The scores used to build the curve stay fixed.',
    choiceFeedback:['','B makes fewer total errors, but misses cost five times as much as false alerts.','The ROC AUC describes score ranking across thresholds, and this change keeps the ranking fixed.'],
    repair:'If a miss costs 3 instead, which cutoff would you choose?',
    repairAnswer:'B. A costs 19 and B costs 16.'
  },
  {
    id:'split-gini-before-depth',topic:'trees',skill:'Compute weighted impurity and check the leaf rule',
    prompt:'A node has 8 rows, 4 of them positive. Split A gives two size-4 children with 3 and 1 positives. Split B gives a size-2 child with 2 positives and a size-6 child with 2 positives. Which split has the lower weighted Gini? Use 2p(1 − p) for a child with positive fraction p.',
    choices:['A, because its two children have the same size.','B, because its weighted Gini is 1/3, versus 3/8 for A.','They tie because both splits start from the same positive fraction.'],
    answer:1,why:'A has Gini 3/8 in each child. B has Gini 0 in the small pure child and 4/9 in the large child, giving (2/8)×0 + (6/8)×(4/9) = 1/3.',
    choiceFeedback:['Equal sizes simplify weighting. They do not make a split purer.','','The parent fraction is fixed, but the split changes each child’s fraction.'],
    repair:'Now require at least three rows in each leaf. Which of these splits can the tree use?',
    repairAnswer:'Only A. Split B makes a size-2 leaf.'
  },
  {
    id:'eta-loss-direction-and-outliers',topic:'forecast',skill:'Choose a loss for asymmetric errors or extreme residuals',
    prompt:'A trip takes 40 minutes. One model predicts 35 and another predicts 45. Compare the predictions under standard symmetric Huber loss and P80 quantile loss. Which statement holds?',
    choices:['Huber loss is larger for 35, while the P80 losses tie.','Both losses tie because the absolute errors match.','Huber losses tie, and the P80 loss is larger for 35.'],
    answer:2,why:'Huber loss is symmetric in the residual. It is quadratic near zero and grows linearly beyond its cutoff. P80 quantile loss charges 0.8×5 for the underestimate and 0.2×5 for the overestimate.',
    choiceFeedback:['Huber depends on the magnitude here. P80 gives the two error directions different weights.','Only the symmetric loss ties. The quantile loss makes being too early more costly.',''],
    repair:'A sample has prediction errors 0 and 10 minutes. What are MSE and RMSE?',
    repairAnswer:'MSE = (0² + 10²)/2 = 50 minutes². RMSE = √50, about 7.07 minutes.'
  },
  {
    id:'odds-change-before-threshold',topic:'logistic',skill:'Apply a change in log-odds before classifying',
    prompt:'A logistic model predicts probability 0.25. Increasing one input by one unit adds ln(3) to the logit, with other inputs fixed. The decision cutoff is 0.6. What are the new probability and class?',
    choices:['0.50 and negative.','0.75 and positive.','0.25 and negative.'],
    answer:0,why:'The starting odds are 0.25/0.75 = 1/3. Adding ln(3) to the logit triples the odds to 1, giving probability 0.5. That falls below the decision cutoff.',
    choiceFeedback:['','The factor of three acts on odds.','The coefficient changes the logit, so the probability changes.'],
    repair:'On a positive training example at the new score, what direction should an unpenalized logistic gradient step move its score?',
    repairAnswer:'Upward. The derivative of log loss with respect to the score is p − y = 0.5 − 1 = −0.5, so descent increases the score.'
  },
  {
    id:'regularization-zero-at-a-corner',topic:'regularization',skill:'Explain how lasso can keep a coefficient at zero',
    prompt:'Near weight w = 0, the data loss falls by about 0.3 per unit when you move w a little to the right, and rises when you move left. Use λ = 0.5. Which penalty can keep w at zero in this one-weight convex fit?',
    choices:['Both λw²/2 and λ|w|.','Only λ|w|.','Only λw²/2.'],
    answer:1,why:'Moving a little right costs 0.5 per unit under λ|w|, more than the gain of 0.3. Moving left increases the data loss and the penalty. The squared penalty starts with zero slope, so a small rightward move still improves the ridge objective.',
    choiceFeedback:['The cost of a tiny move under ridge is quadratic, so it grows more slowly than the linear gain.','','Absolute value creates a corner at zero. That corner can stop a small move in either direction.'],
    repair:'If λ drops to 0.2, can this lasso fit still stay at zero?',
    repairAnswer:'No. A small rightward move now gains about 0.3 per unit and costs only 0.2 per unit.'
  },
  {
    id:'five-fold-versus-loo',topic:'cv',skill:'Count the training and held-out rows for two validation designs',
    prompt:'You compare linear regression and nearest neighbors using 20 development rows. For each model, how many times does a particular row receive a held-out prediction in five-fold cross-validation and in leave-one-out? How many rows train each fit in the two designs?',
    choices:['Five and twenty held-out predictions, with 16 and 19 training rows.','One held-out prediction in each, with 4 and 1 training rows.','One held-out prediction in each, with 16 and 19 training rows.'],
    answer:2,why:'A row belongs to exactly one held-out fold in either design. Five equal folds leave 4 out for each fit. Leave-one-out holds out 1 row for each fit.',
    choiceFeedback:['Those are the numbers of fits, not the numbers of held-out predictions for one row.','Four and one are the held-out set sizes.',''],
    repair:'If you fit once on 16 rows and validate on 4, how many rows get a held-out prediction in that procedure?',
    repairAnswer:'Four. Cross-validation rotates the held-out fold so all 20 rows get a prediction.'
  },
  {
    id:'bootstrap-and-node-randomness',topic:'forests',skill:'Tell the row draw from a random forest’s feature draw',
    prompt:'A random forest uses bootstrap samples. One tree draws rows A, A, B, C, E from training rows A through E. It considers two features at each split. Which description is correct?',
    choices:['A counts twice, D can be tested on this tree out of bag, and each split draws a new feature subset.','A counts once, D cannot be tested on this tree, and the root’s feature subset applies to the entire tree.','A counts twice, and D must be added back before fitting the children.'],
    answer:0,why:'A bootstrap sample draws with replacement, so repeated rows contribute repeatedly. D is absent from this tree’s fit. The forest samples candidate features independently at each split from the available feature list.',
    choiceFeedback:['','The bootstrap retains multiplicity. A feature excluded at the root can be considered by a child.','Children use the bootstrap rows routed to them. The omitted row stays out of the tree’s fit.'],
    repair:'If you let every split consider all features, what still makes the trees differ?',
    repairAnswer:'The bootstrap row samples. This is ordinary bagging of trees under the same splitting rules.'
  },
  {
    id:'xor-needs-an-interaction',topic:'svm',skill:'Recognize which feature makes XOR linearly separable',
    prompt:'Four points have x₁ and x₂ each equal to either −1 or +1. Equal signs get label +1, and opposite signs get label −1. Which change makes a linear SVM able to separate the four points?',
    choices:['Increase the penalty for hinge loss while keeping the original features.','Add the feature x₁x₂ and fit in the new feature space.','Lower the class cutoff while keeping a linear score in x₁ and x₂.'],
    answer:1,why:'The interaction x₁x₂ is +1 for equal signs and −1 for opposite signs. A cut at zero in this new feature separates all four. In the original plane the opposite corners of the square share a label.',
    choiceFeedback:['Changing the penalty keeps a straight boundary in the original plane.','','Changing a cutoff shifts a straight boundary, which cannot separate the opposite corners here.'],
    repair:'A positive point in the new feature space has score 0.7. What is its hinge loss, max(0, 1 − y·score)?',
    repairAnswer:'0.3. The class is correct, and the signed score is still inside the margin.'
  },
  {
    id:'ridge-scale-within-folds',topic:'regularization',skill:'Compare feature scales fairly without leakage',
    prompt:'A ridge-penalized logistic model uses one measurement in metres and another in millimetres. You want to standardize features and tune λ with cross-validation. Which workflow evaluates the same scaling and fitting procedure you would use for a new individual input?',
    choices:['Standardize using all rows including the final test, then run cross-validation.','Standardize each validation fold using its own means and scales.','For each fold, learn means and scales on its training rows. Use those values for training and validation, and refit the preprocessing on all development rows after choosing λ.'],
    answer:2,why:'The model and its preprocessing are learned together from the training portion of each fold. Standardizing also makes equal penalty treatment more meaningful when one coefficient is measured per metre and another per millimetre.',
    choiceFeedback:['Test information would already affect preprocessing.','This puts validation rows on a different coordinate scale from the model fitted on training.',''],
    repair:'If a library uses C as inverse regularization strength, what happens to the penalty when C increases?',
    repairAnswer:'The regularization gets weaker. Choose C using held-out prediction loss just as you would choose λ.'
  }
];

const alternatives = [
  {
    replaces:'train-and-validation-curves',id:'more-data-test-overfit',topic:'fit',skill:'Distinguish a model change from a sample change',
    prompt:'With 40 training rows, a flexible model has 2% training error and 24% validation error. With 200 comparable training rows it has 5% training error and 14% error on the same validation set. What improved?',
    choices:['Its generalization on this validation set.','Its accuracy on the respective training sets.','The capacity of the model class.'],
    answer:0,why:'Validation error dropped by 10 points. The training error increased and the model class was held fixed.',
    choiceFeedback:['','Training error went up by three points.','The experiment changed the training sample size.'],
    repair:'What would make this result less dependent on one validation set?',
    repairAnswer:'Repeat the comparison across matched splits of comparable data.'
  },
  {
    replaces:'five-fold-versus-loo',id:'duplicates-cross-folds',topic:'cv',skill:'Choose the unit of a held-out split',
    prompt:'Every machine contributes five nearly identical rows. You want to predict on new machines. Which split best measures that goal?',
    choices:['Randomly split the rows, allowing the same machine in both sets.','Hold out all rows from the same machine together.','Fit on all machines and evaluate on those same machines.'],
    answer:1,why:'A held-out machine matches the deployment target. If its other rows appear in training, a model may exploit machine-specific similarities.',
    choiceFeedback:['Rows from the same machine can leak its characteristics across the split.','','The test rows would have been used in fitting.'],
    repair:'If the intended use were predicting future hours on the same machines, what split would be worth trying?',
    repairAnswer:'Hold out later time periods within the machines and train on earlier periods.'
  },
  {
    replaces:'cutoff-changes-cost-not-ranking',id:'threshold-from-costs',topic:'metrics',skill:'Pick a class action using calibrated probabilities',
    prompt:'For a calibrated positive probability p, a false alert costs 1 and a missed positive costs 4. Correct decisions cost zero. What is the smallest p at which predicting positive has no greater expected cost?',
    choices:['0.8.','0.5.','0.2.'],
    answer:2,why:'Predicting positive costs 1−p on average. Predicting negative costs 4p. The positive action is at least as good when 1−p ≤ 4p, so p ≥ 0.2.',
    choiceFeedback:['The expensive error is a miss, which pushes the positive cutoff lower.','A 0.5 cutoff gives equal weight to the two types of errors.',''],
    repair:'What happens to the cutoff if a miss and a false alert cost the same?',
    repairAnswer:'It returns to 0.5.'
  },
  {
    replaces:'forecast-two-denominators',id:'aggregate-with-a-zero-actual',topic:'forecast',skill:'Handle a zero actual value in a percentage metric',
    prompt:'On two days actual demand is 0 and 20. The forecasts are 3 and 17. Use WMAPE = total absolute error divided by total actual demand. What can you report?',
    choices:['WMAPE is 30%, while ordinary MAPE needs a convention for the zero-demand day.','Both are 15%.','Both are undefined.'],
    answer:0,why:'The numerator of WMAPE is 3 + 3 and the total actual demand is 20. Ordinary MAPE needs to divide the first day’s error by zero.',
    choiceFeedback:['','15% uses only the second day.','The total denominator for WMAPE is positive.'],
    repair:'If you doubled every actual and forecast here, would WMAPE change?',
    repairAnswer:'No. The total error and total actual demand both double.'
  },
  {
    replaces:'perceptron-one-negative-update',id:'correct-point-three-learning-rules',topic:'perceptron',skill:'Compare contributions from the same correct class',
    prompt:'A positive training example has raw score 0.8. Ignore regularization. Which example losses still push the score upward?',
    choices:['Only the perceptron rule.','Logistic loss and SVM hinge loss.','Only SVM hinge loss.'],
    answer:1,why:'The sign is already correct, so the perceptron has no update. The probability is below 1, and the signed margin is below 1, so both other losses still respond.',
    choiceFeedback:['There is no perceptron mistake at a positive score.','','Logistic loss continues to respond to a positive example whose probability is below 1.'],
    repair:'At score 1.5, which of the three still gives this example a nonzero contribution to the score gradient?',
    repairAnswer:'Logistic loss only. The sign is correct and the score exceeds the hinge margin.'
  },
  {
    replaces:'odds-change-before-threshold',id:'one-logistic-gradient-step',topic:'logistic',skill:'Trace a logistic weight update',
    prompt:'A logistic model has no intercept. For a single example x = 2, y = 0, it predicts p = 0.75. The derivative of log loss with respect to its weight is (p − y)x. With learning rate 0.2, how should the weight change?',
    choices:['Increase by 0.30.','Decrease by 0.15.','Decrease by 0.30.'],
    answer:2,why:'The gradient is (0.75 − 0)×2 = 1.5. Gradient descent subtracts 0.2×1.5 = 0.30 from the weight, lowering the positive probability at x = 2.',
    choiceFeedback:['That moves in the direction of increasing loss for this example.','Include the feature value x = 2 in the gradient.',''],
    repair:'At the same x and p, how would the update change if the true label were 1?',
    repairAnswer:'The gradient is (0.75 − 1)×2 = −0.5, so the weight increases by 0.1.'
  },
  {
    replaces:'xor-needs-an-interaction',id:'svm-nearest-opposite-pair',topic:'svm',skill:'Locate the hard-margin boundary',
    prompt:'On a line, the negative points are −8 and −3. The positive points are 1 and 9. Where does a hard-margin linear SVM put its boundary?',
    choices:['−1.','0.','3.'],
    answer:0,why:'The nearest opposite labels are at −3 and 1. The midpoint −1 leaves a distance of two from each.',
    choiceFeedback:['','Zero lies in the gap, but only one unit away from the nearest positive.','Three lies beyond the positive point at 1, so it cannot separate the data.'],
    repair:'If you move the point at 9 to 20, what happens to the boundary?',
    repairAnswer:'It stays at −1 because the nearest opposite pair stays the same.'
  },
  {
    replaces:'split-gini-before-depth',id:'tree-routing-and-class-cutoff',topic:'trees',skill:'Separate the split rule from the final class cutoff',
    prompt:'Two inputs reach the same fitted tree leaf. The leaf contains 6 positives and 4 negatives. What happens if the probability cutoff for a positive class rises from 0.5 to 0.7?',
    choices:['One input may switch class while the other stays positive.','Both switch to negative, with the same fitted tree intact.','The fitted split tests change before the classes can change.'],
    answer:1,why:'Both inputs share the leaf score 0.6. It clears the first cutoff and falls below the second. The trained routing has not changed.',
    choiceFeedback:['The leaf gives the same score to both inputs.','','The cutoff changes the class assigned after routing.'],
    repair:'What change could give the two inputs different leaf scores?',
    repairAnswer:'Fit a tree with a split that routes the two inputs to different leaves with different class fractions.'
  },
  {
    replaces:'bootstrap-and-node-randomness',id:'forest-vote-and-score-average',topic:'forests',skill:'Distinguish score averaging from voting',
    prompt:'Three trees give positive scores 0.88, 0.42, and 0.42 for one case. At a cutoff of 0.5, what do mean-score aggregation and majority vote of the class labels predict?',
    choices:['Both positive.','Both negative.','The mean score predicts positive, and the majority vote predicts negative.'],
    answer:2,why:'The mean is 1.72/3 ≈ 0.573. Two trees on their own fall below the cutoff, so a majority vote gives negative.',
    choiceFeedback:['Only one individual tree votes positive.','The high first score lifts the mean above 0.5.',''],
    repair:'If all trees always produced the same score, would averaging their values change that score?',
    repairAnswer:'No. Identical predictions give their common value after averaging.'
  }
];

export function reviewQuestions(prior) {
  if (!Number.isFinite(Date.parse(prior?.completedAt)) || !prior.answers || !prior.unsure) return core;
  const previous=day10Questions(prior.questionIds);
  if (!previous) return core;
  let focus=null;
  let highest=0;
  for (const alternate of alternatives) {
    const area=previous.filter(q=>q.topic===alternate.topic&&Number.isInteger(prior.answers[q.id])&&q.choices[prior.answers[q.id]]);
    const weight=area.reduce((sum,q)=>sum+(prior.answers[q.id]===q.answer?Number(Boolean(prior.unsure[q.id])):2),0);
    const priority=area.length?weight/area.length:0;
    if (priority>highest) {
      highest=priority;
      focus=alternate;
    }
  }
  return focus?core.map(q=>q.id===focus.replaces?focus:q):core;
}

export function fromSavedIds(ids) {
  if (!Array.isArray(ids) || ids.length!==core.length) return null;
  const selected=ids.map((id,i)=>id===core[i].id?core[i]:alternatives.find(q=>q.id===id&&q.replaces===core[i].id));
  return selected.every(Boolean)&&selected.filter((q,i)=>q!==core[i]).length<=1?selected:null;
}
