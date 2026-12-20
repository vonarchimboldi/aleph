import {fromSavedIds as previousQuestions} from './days-1-9-bank.mjs';

export const topics = {
  fit: 'Overfitting and underfitting',
  cv: 'Cross-validation',
  metrics: 'Classification metrics',
  forecast: 'Forecasting losses and weighting',
  perceptron: 'Perceptron and weight updates',
  logistic: 'Logits and logistic regression',
  svm: 'Support vector machines',
  trees: 'Decision trees',
  forests: 'Bootstrap aggregation and random forests'
};

export const core = [
  {
    id:'keep-detail-on-new-data',topic:'fit',skill:'Compare training and validation together',
    prompt:'Three trees score 61%, 86%, and 99% on training at depths 1, 4, and 18. Their validation accuracies are 60%, 82%, and 73% on the same rows. Which depth would you carry forward?',
    choices:['Depth 1, because its train–validation gap is smallest.','Depth 4, because its validation accuracy is highest.','Depth 18, because it nearly fits every training label.'],
    answer:1,why:'Depth 4 gives the best estimate on unseen rows in this comparison. The shallow tree struggles on training. The deepest tree’s training improvement comes with a drop in validation accuracy.',
    choiceFeedback:['A small gap can occur when both accuracies are low.','','The deepest tree has already used the training labels to choose its splits.'],
    repair:'What would give stronger evidence that depth 4 generalizes better?',
    repairAnswer:'Compare the depths on the same cross-validation folds and inspect the fold-level scores and their mean.'
  },
  {
    id:'forest-tuning-keeps-test-sealed',topic:'cv',skill:'Keep settings selection inside development folds',
    prompt:'You want to choose a forest’s maximum depth and the number of candidate features per node. You have 200 development rows and a reserved test set. Which workflow is valid?',
    choices:['Fit each setting once on all 200 rows and rank the training scores.','Use the test set to pick the depth, then use it again to report accuracy.','Fit each setting on each training fold, compare mean validation scores, refit the winner on all 200 rows, and then test it.'],
    answer:2,why:'Validation compares settings using unseen rows for each fit. After selection the final model can use all development data. The reserved test measures a model whose settings it had no role in choosing.',
    choiceFeedback:['Training rows influenced every fitted cut.','Once a score influences a choice, its rows are part of model selection.',''],
    repair:'With five equal folds, how many rows fit each intermediate forest, and how many fit the final forest?',
    repairAnswer:'160 rows per fold fit and 200 for the final refit.'
  },
  {
    id:'more-alerts-two-denominators',topic:'metrics',skill:'Separate recall, precision, and score ranking',
    prompt:'There are 30 actual positives. A cutoff flags 18 positives and 6 negatives. Lowering the cutoff adds no positives and 6 more negatives. What happens?',
    choices:['Recall stays the same, precision falls, and ROC AUC from the scores is unchanged.','Recall falls and precision stays the same.','Recall and ROC AUC both rise.'],
    answer:0,why:'Recall remains 18/30. Precision falls from 18/24 to 18/30 as the alert set grows. The cutoff leaves the ordering of the model scores unchanged, so ROC AUC stays the same.',
    choiceFeedback:['','Recall divides by actual positives. Precision divides by all alerts.','The newly flagged points are all negatives. ROC AUC uses the ranking of all original scores.'],
    repair:'If the lower cutoff added 3 actual positives as well, what would recall become?',
    repairAnswer:'21/30 = 70%.'
  },
  {
    id:'pooled-error-under-demand-shift',topic:'forecast',skill:'Predict the effect of changing the weights in a ratio',
    prompt:'A store has a 30% absolute percentage error and another has 10%. Their rates stay fixed. The 10% store grows as a share of total demand. Across the two stores, what happens to MAPE and to WMAPE (total absolute error divided by total demand)?',
    choices:['Both stay fixed.','MAPE stays fixed at 20%, while WMAPE falls toward 10%.','MAPE falls, and WMAPE stays fixed.'],
    answer:1,why:'MAPE gives the two unchanged percentages equal weight. WMAPE gives more weight to the store contributing more demand, so increasing the low-error store’s share pulls it down.',
    choiceFeedback:['The unchanged rates keep the simple mean fixed. The pooled weights can still change.','','The simple mean ignores demand. The pooled error depends on it.'],
    repair:'If the low-error store contributes three quarters of total demand, what is WMAPE?',
    repairAnswer:'(1/4)×30% + (3/4)×10% = 15%.'
  },
  {
    id:'weight-update-on-a-correct-point',topic:'perceptron',skill:'Distinguish a correct classification from a zero update',
    prompt:'A correctly classified positive point has signed score 0.4 and logistic probability below 1. Consider only the contribution from this point, with no penalty. Which description fits the ordinary perceptron, logistic loss, and SVM hinge loss?',
    choices:['All three have zero contribution because the predicted class is correct.','The perceptron updates, while hinge loss does not.','The perceptron has no update. Logistic loss and hinge loss both still contribute.'],
    answer:2,why:'The perceptron leaves a correct positive score alone. Logistic loss still responds to the probability error. Hinge loss is active because the signed score is below 1.',
    choiceFeedback:['A model can penalize a correct point that is uncertain or close to the boundary.','The hinge stays active inside the margin. The perceptron already has the correct sign.',''],
    repair:'If the signed score becomes 1.4 while the probability remains below 1, which example contribution stays active?',
    repairAnswer:'Only logistic loss. The point is correctly classified and outside the hinge margin.'
  },
  {
    id:'double-odds-then-decide',topic:'logistic',skill:'Convert a coefficient change to an odds change and then a class',
    prompt:'A logistic model starts at positive probability 0.5. Changing one input adds ln(2) to the logit. The positive cutoff is 0.7. What does it predict after the input change?',
    choices:['Probability 2/3 and class negative.','Probability 1 and class positive.','Probability 0.5 and class negative.'],
    answer:0,why:'Probability 0.5 means odds 1. Adding ln(2) doubles the odds to 2, giving probability 2/(1+2) = 2/3. That is below the cutoff.',
    choiceFeedback:['','The factor of two multiplies the odds.','The input change adds to the log-odds, so the probability changes.'],
    repair:'At cutoff 0.6, what happens to the score and predicted class for the same point?',
    repairAnswer:'The score stays 2/3. The lower cutoff changes its class to positive.'
  },
  {
    id:'support-point-moves-boundary',topic:'svm',skill:'Use geometry to decide when a support-vector change matters',
    prompt:'Negative points on a line are at −7 and −2, and positives are at 4 and 9. Which change moves the hard-margin boundary?',
    choices:['Move the negative at −7 to −12.','Move the positive at 4 to 2.','Move the positive at 9 to 13.'],
    answer:1,why:'The boundary balances the gap between the closest opposite labels. Those points are initially −2 and 4. Moving 4 changes that gap, while the other moves keep the nearest pair the same.',
    choiceFeedback:['−7 is farther from the boundary than the negative at −2.','','4 remains the nearest positive after that move.'],
    repair:'Where does the boundary move after 4 moves to 2, and what is the distance to each nearest point?',
    repairAnswer:'It moves to 0 and is 2 units from each nearest point.'
  },
  {
    id:'child-gini-needs-drawn-counts',topic:'trees',skill:'Weight impurities by the child sizes',
    prompt:'A tree split gives a pure child with 2 rows and a child with 6 rows, 3 of them positive. What is the weighted child Gini? Use Gini = 2p(1 − p).',
    choices:['0.25','0.50','0.375'],
    answer:2,why:'The pure child has Gini 0. The six-row child has Gini 0.5. Weighting them by 2/8 and 6/8 gives 0.375.',
    choiceFeedback:['That gives the two children equal weight.','That keeps only the larger child’s impurity.',''],
    repair:'If the pure child has two positives, what is the decrease from the parent’s Gini?',
    repairAnswer:'The parent has five positives out of eight. Its Gini is 2×(5/8)×(3/8) = 0.46875, so the decrease is 0.09375.'
  },
  {
    id:'leaf-routes-keep-together',topic:'trees',skill:'Read a leaf score and change a prediction cutoff',
    prompt:'Two points with different feature values reach the same fitted tree leaf. It contains 7 positive and 3 negative training rows. If the cutoff moves from 0.6 to 0.8, what happens to these two predictions?',
    choices:['Both move from positive to negative.','One can switch while the other stays positive.','The tree must move one of its fitted split thresholds first.'],
    answer:0,why:'The two points share the same leaf score, 0.7. Changing the class cutoff makes the entire leaf switch. The fitted routing tests stay fixed.',
    choiceFeedback:['','Every point in a leaf gets its score from the same training counts.','A prediction cutoff is applied after routing to the leaf.'],
    repair:'A third point reaches a different leaf with 9 positives out of 10. What is its prediction at both cutoffs?',
    repairAnswer:'Positive at both because its score is 0.9.'
  },
  {
    id:'same-row-gets-three-draws',topic:'forests',skill:'Trace row multiplicities in a bootstrap fit',
    prompt:'A training set has rows A through F. One tree draws B, B, A, D, F, B with replacement. Suppose a proposed cut sends A, B, and C left and D, E, and F right. How many drawn rows does each child contain?',
    choices:['Left 3 and right 3, because the original set has six rows.','Left 4 and right 2, because B contributes three times.','Left 2 and right 2, because each distinct row contributes once.'],
    answer:1,why:'The left child receives B three times and A once. The right child receives D and F once each. C and E were omitted from this tree’s training sample.',
    choiceFeedback:['Count the sampled rows for this tree.','', 'Duplicates have weight in the bootstrap tree and are kept in the count.'],
    repair:'Which rows can serve as out-of-bag examples for this tree?',
    repairAnswer:'C and E, the two original rows missing from the draw.'
  },
  {
    id:'bagging-fits-before-averaging',topic:'forests',skill:'Put the full bagging procedure in order',
    prompt:'You want to bag three decision trees from 100 labeled rows. Which sequence implements bootstrap aggregation?',
    choices:['Split the rows into three disjoint groups, fit a tree to each, and average their scores.','Draw three samples, pool the 300 rows, and fit one tree.','For each tree, draw 100 times with replacement from the original rows and fit it separately. Average the three leaf scores for a new input.'],
    answer:2,why:'Bagging trains a separate model for each bootstrap sample. The aggregation happens when assembling the predictions for a new input.',
    choiceFeedback:['A partition is a different sampling rule. A bootstrap sample can reuse rows and omit others.','Pooling produces only one fitted tree, so there are no separate predictions to combine.',''],
    repair:'What would happen if you trained the same deterministic tree three times on the exact same rows?',
    repairAnswer:'The three predictions would be identical, so their mean would equal the single-tree prediction.'
  },
  {
    id:'forest-child-draws-from-full-list',topic:'forests',skill:'Trace the candidate feature set at successive nodes',
    prompt:'A forest tree has four features and chooses two per node. At the root it draws {x₂, x₄} and uses a cut on x₂. At its left child it draws {x₁, x₃}. Using the rows that reached that child, x₁ has the legal cut with lowest weighted Gini, and that cut improves on the parent’s Gini. What happens?',
    choices:['The child may split on x₁ even though the root did not consider it.','The child must draw again because x₁ was excluded at the root.','The child should use x₂ because a tree keeps the root’s feature list.'],
    answer:0,why:'At each eligible node the forest draws a fresh candidate set from the full feature list. The node searches thresholds on its own rows only for those sampled features.',
    choiceFeedback:['','Root exclusions do not carry forward to children.','That would reuse one subset for an entire tree, which differs from the per-node rule.'],
    repair:'If every node is allowed to consider all four features, what is left to make trees differ?',
    repairAnswer:'Their bootstrap row samples. The random restriction on candidate features disappears.'
  },
  {
    id:'vote-or-average-on-the-same-point',topic:'forests',skill:'Combine leaf predictions using the stated rule',
    prompt:'Three trees give positive leaf scores 0.92, 0.48, and 0.46 for one point. A score above 0.5 predicts positive. What does probability averaging predict, and what does a majority vote of the three labels predict?',
    choices:['Both negative.','Average positive, majority vote negative.','Both positive.'],
    answer:1,why:'The mean score is (0.92 + 0.48 + 0.46)/3 = 0.62. The labels are positive, negative, negative. Thresholding each score before combining them loses information about distance from the cutoff.',
    choiceFeedback:['Two labels are negative, but the 0.92 brings the mean above the cutoff.','','Only one individual score is above 0.5.'],
    repair:'What happens for scores 0.62, 0.61, and 0.10?',
    repairAnswer:'The mean is about 0.443 and predicts negative. Two of the individual scores are above 0.5, so the majority vote is positive.'
  },
  {
    id:'oob-use-only-trees-that-missed-it',topic:'forests',skill:'Keep a training row out of the trees used to test it',
    prompt:'Training row E was drawn by Trees 2 and 4. It was omitted by Trees 1 and 3. Which trees should contribute its out-of-bag prediction?',
    choices:['All four trees.','Trees 2 and 4.','Trees 1 and 3.'],
    answer:2,why:'For one training row, combine the predictions from trees whose bootstrap samples left it out. Trees 1 and 3 never fitted row E.',
    choiceFeedback:['Two of those trees fitted E and would mix in-sample predictions with held-out ones.','Those are the trees that used the row to fit their splits or leaves.',''],
    repair:'Can a different row have a different set of eligible trees?',
    repairAnswer:'Yes. Out-of-bag membership is defined separately for each row and tree.'
  },
  {
    id:'variance-floor-seven-trees',topic:'forests',skill:'Explain which part of prediction noise averaging removes',
    prompt:'Seven tree scores have equal variance and pairwise correlation 0.3 at a fixed input. The ratio of the ensemble’s score variance to one tree’s is ρ + (1 − ρ)/B. What is the ratio at B = 7, and where does it go as B grows?',
    choices:['0.40 now, approaching 0.30.','1/7 now, approaching zero.','0.30 now, rising toward 1.'],
    answer:0,why:'The shared part is 0.3. The remaining 0.7 divided across seven scores contributes 0.1. Increasing B shrinks that second term and leaves the shared part.',
    choiceFeedback:['','A 1/B result assumes zero correlation.','At a finite number of trees the unshared term is still present.'],
    repair:'If every tree systematically underestimates a particular group, will adding similar trees automatically fix that group’s average?',
    repairAnswer:'The mean can remain too low. Averaging reduces variation among scores, while a shared error can persist.'
  }
];

const alternatives = [
  {
    replaces:'keep-detail-on-new-data',id:'one-label-shifts-a-root',topic:'fit',skill:'Recognize sensitivity to one label',
    prompt:'One training label changes. You refit an otherwise identical deep tree and find that its root split changes. What can this reveal?',
    choices:['A tree fit can be sensitive to the training sample, and later branches can change as a result.','The training dataset has to be twice as large now.','Only the score in one old leaf could possibly change.'],
    answer:0,why:'The root is chosen by comparing candidate split scores using labels. A small change can alter which cut wins. The new root can send many rows to different children.',
    choiceFeedback:['','The same number of rows can carry different labels.','A refit can change the structure as well as the leaf fractions.'],
    repair:'What comparison would tell you whether the change improved prediction?',
    repairAnswer:'Compare the two fits on the same untouched validation examples.'
  },
  {
    replaces:'forest-tuning-keeps-test-sealed',id:'refit-after-ten-folds',topic:'cv',skill:'Count the role of each example across folds',
    prompt:'You run ten equal folds on 90 development rows for one value of maximum depth. How many times does each row contribute a held-out prediction, and how many training rows does each fit use?',
    choices:['Ten held-out predictions and 90 training rows.','One held-out prediction and 81 training rows.','Nine held-out predictions and 9 training rows.'],
    answer:1,why:'Each row appears in exactly one nine-row validation fold. Each fit uses the other nine folds, for 81 training rows.',
    choiceFeedback:['One of the ten fits holds out each particular row.','', 'Nine is the number of fits in which that row belongs to training.'],
    repair:'After choosing a setting, how many development rows can the final model fit?',
    repairAnswer:'All 90. A separate test set can evaluate the final choice.'
  },
  {
    replaces:'more-alerts-two-denominators',id:'high-miss-cost-changes-choice',topic:'metrics',skill:'Choose a threshold using costs',
    prompt:'Cutoff A gives 3 missed positives and 10 false alerts. Cutoff B gives 6 misses and 3 false alerts. A miss costs 4 and a false alert costs 1. Which is cheaper?',
    choices:['B, because it makes 9 mistakes versus 13.','They tie.','A, because its total cost is 22 versus 27.'],
    answer:2,why:'A costs 4×3 + 10 = 22. B costs 4×6 + 3 = 27. Count each type with its own cost.',
    choiceFeedback:['Counting each mistake equally ignores the larger cost of a miss.','Multiply the misses by four before comparing.',''],
    repair:'Which cutoff is cheaper if both errors cost one?',
    repairAnswer:'B, with 9 total errors versus 13.'
  },
  {
    replaces:'pooled-error-under-demand-shift',id:'eta-error-direction-recheck',topic:'forecast',skill:'Use the direction of an error for quantile loss',
    prompt:'A trip takes 40 minutes. Two predictions for the P80 ETA are 35 and 45 minutes. Their absolute errors are equal. Which pays more under quantile loss?',
    choices:['35 minutes, costing 4 rather than 1.','45 minutes, costing 4 rather than 1.','They pay the same.'],
    answer:0,why:'For P80 the underestimate pays 0.8×5 and the overestimate pays 0.2×5.',
    choiceFeedback:['','An underestimate gets the larger weight for P80.','Equal absolute errors would tie under absolute loss.'],
    repair:'Would equal over- and underestimates tie at the 0.5 quantile?',
    repairAnswer:'Yes. Both directions get weight 0.5.'
  },
  {
    replaces:'weight-update-on-a-correct-point',id:'perceptron-updates-same-point',topic:'perceptron',skill:'Follow a negative mistake through one update',
    prompt:'A negative example x = (2, 1) gets raw perceptron score +7. With step size 1 and a bias update, what score does the same example get immediately after the update?',
    choices:['−1.','+1.','+2.'],
    answer:1,why:'Subtract x from the weights and 1 from the bias. The same example’s score falls by x·x + 1 = 6, giving +1.',
    choiceFeedback:['The update subtracts six from seven.','','A score of +2 leaves out the bias update.'],
    repair:'Would the next immediate visit update the model again?',
    repairAnswer:'Yes. Its score is still positive for a negative example.'
  },
  {
    replaces:'double-odds-then-decide',id:'raw-score-for-new-cutoff',topic:'logistic',skill:'Move a logistic cutoff on the score scale',
    prompt:'A fitted logistic model has score z = x₁ + 2x₂. A positive prediction requires sigmoid probability at least 0.8. Where is the new boundary?',
    choices:['x₁ + 2x₂ = 0.8.','x₁ + 2x₂ = 0.','x₁ + 2x₂ = ln(4).'],
    answer:2,why:'The probability cutoff 0.8 has odds 0.8/0.2 = 4 and logit ln(4). Points at that raw score make up the boundary.',
    choiceFeedback:['Use the logit of the probability cutoff on the score scale.','That is the boundary for a cutoff of 0.5.',''],
    repair:'Does raising only the cutoff refit the weights?',
    repairAnswer:'No. It changes which scores are assigned the positive label.'
  },
  {
    replaces:'support-point-moves-boundary',id:'svm-inside-margin-update',topic:'svm',skill:'Separate the class sign from the margin requirement',
    prompt:'A positive example has SVM score 0.6. What are its predicted class and its hinge loss max(0, 1 − y·score) for y = +1?',
    choices:['Positive, with hinge loss 0.4.','Positive, with hinge loss 0.','Negative, with hinge loss 0.4.'],
    answer:0,why:'Its score has the correct sign. The signed score is still less than 1, giving loss 1 − 0.6 = 0.4.',
    choiceFeedback:['','Only points with signed scores at least 1 have no hinge loss.','The class boundary is at score zero. The margin requirement is higher.'],
    repair:'If the score for the same point rises to 1.2, what happens?',
    repairAnswer:'It stays positive and the hinge loss becomes zero.'
  },
  {
    replaces:'child-gini-needs-drawn-counts',id:'min-leaf-gate-before-comparing',topic:'trees',skill:'Check split constraints before comparing impurity',
    prompt:'One split gives 1 and 11 rows with weighted Gini 0.20. Another gives 4 and 8 rows with weighted Gini 0.26. Both improve on the parent. Minimum leaf size is 3. Which can the tree use?',
    choices:['The 1-and-11 split, because 0.20 is smaller.','The 4-and-8 split, because both children meet the size limit.','Either, because the parent holds 12 rows.'],
    answer:1,why:'The tree compares only legal cuts. A size-one child violates the minimum, so the lowest legal Gini among the two is 0.26.',
    choiceFeedback:['First check the size of each child.','','Minimum leaf size applies to both children, independently of the parent count.'],
    repair:'What happens to the choice if you lower the minimum to 1?',
    repairAnswer:'Both cuts are allowed. The 1-and-11 split wins with Gini 0.20.'
  }
];

export function reviewQuestions(prior) {
  if(!Number.isFinite(Date.parse(prior?.completedAt))||!prior.answers||!prior.unsure) return core;
  const previous=previousQuestions(prior.questionIds);
  if(!previous) return core;
  let focus=null;
  let highest=0;
  for(const alternate of alternatives) {
    const area=previous.filter(q=>q.topic===alternate.topic&&Number.isInteger(prior.answers[q.id])&&q.choices[prior.answers[q.id]]);
    const weight=area.reduce((sum,q)=>sum+(prior.answers[q.id]===q.answer?Number(Boolean(prior.unsure[q.id])):2),0);
    const priority=area.length?weight/area.length:0;
    if(priority>highest) {
      highest=priority;
      focus=alternate;
    }
  }
  return focus?core.map(q=>q.id===focus.replaces?focus:q):core;
}

export function fromSavedIds(ids) {
  if(!Array.isArray(ids)||ids.length!==core.length) return null;
  const selected=ids.map((id,i)=>id===core[i].id?core[i]:
    alternatives.find(q=>q.id===id&&q.replaces===core[i].id));
  return selected.every(Boolean)&&selected.filter((q,i)=>q!==core[i]).length<=1?selected:null;
}
