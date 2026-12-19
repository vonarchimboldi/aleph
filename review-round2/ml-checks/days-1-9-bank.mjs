import {fromSavedIds as day8Questions} from './days-1-8-bank.mjs';

export const topics = {
  cv: 'Cross-validation',
  metrics: 'Classification metrics',
  forecast: 'Forecasting losses and weighting',
  perceptron: 'Perceptron',
  logistic: 'Logits and logistic regression',
  svm: 'Support vector machines',
  fit: 'Overfitting in trees',
  trees: 'Tree splits, predictions and tuning'
};

export const core = [
  {
    id: 'depth-selection-isolation', topic: 'cv', skill: 'Keep tuning and final evaluation separate',
    prompt: 'You are choosing a tree’s maximum depth and minimum leaf size. You have a development set and a reserved test set. Which procedure estimates the performance of the chosen tree on unseen data?',
    choices: ['Choose by training accuracy and use that same accuracy as the estimate.', 'Compare settings with five folds on the development set, refit the winner on all development rows, then score it once on the test set.', 'Score each setting on the test set and report the best test score.'],
    answer: 1,
    why: 'The development folds choose the settings. Once they are fixed, you can learn the final tree from all development rows. The reserved test rows have had no say in either choice.',
    choiceFeedback: ['The training data already influenced the cut locations and leaf scores.', '', 'Using the test set to choose settings makes the reported score part of the selection process.'],
    repair: 'There are 150 development rows in five equal folds. How many rows fit each intermediate tree? How many fit the final tree?',
    repairAnswer: '120 per fold and 150 for the refit.'
  },
  {
    id: 'misses-cost-more', topic: 'metrics', skill: 'Choose a cutoff for the costs that matter',
    prompt: 'Two cutoffs use the same model scores. P gives 2 missed positives and 13 false alarms. Q gives 5 misses and 5 false alarms. Each miss costs 3 and each false alarm costs 1. Which cutoff costs less, and does choosing it change ROC AUC?',
    choices: ['Q costs less. ROC AUC stays the same.', 'P costs less. ROC AUC increases.', 'P costs less. ROC AUC stays the same.'],
    answer: 2,
    why: 'P costs 3×2 + 13 = 19, while Q costs 3×5 + 5 = 20. ROC AUC depends on the original ranking of scores, which neither cutoff changes.',
    choiceFeedback: ['Q makes fewer mistakes in total, but the additional missed positives cost more.', 'One cutoff changes which points are flagged. The model scores and their ranking stay the same.', ''],
    repair: 'What if a miss costs 2 and a false alarm still costs 1?',
    repairAnswer: 'P costs 17 and Q costs 15, so Q is cheaper.'
  },
  {
    id: 'pooled-demand-error', topic: 'forecast', skill: 'Match the denominator to the thing you are averaging',
    prompt: 'Two shops sell 10 and 90 units. Their absolute forecast errors are 4 and 9 units. What are MAPE (the mean of the shops’ percentage errors) and WMAPE (total absolute error divided by total actual demand)?',
    choices: ['25% and 13%.', '13% and 25%.', 'Both are 25%.'],
    answer: 0,
    why: 'The shops’ percentage errors are 40% and 10%, whose mean is 25%. The pooled error is (4 + 9)/(10 + 90) = 13%.',
    choiceFeedback: ['', 'The 13% comes from pooling the units. The 25% gives the two shops equal weight.', 'Pooling gives the shop with 90 units a larger share.'],
    repair: 'If both shops had the same actual demand, how would MAPE and WMAPE compare?',
    repairAnswer: 'They would be equal. Equal demand makes the volume weights equal.'
  },
  {
    id: 'asymmetric-eta', topic: 'forecast', skill: 'Read the direction of a quantile-loss penalty',
    prompt: 'A ride takes 50 minutes. Two P90 predictions are 46 and 56 minutes. Under pinball (quantile) loss, which forecast pays more?',
    choices: ['56 minutes, because it misses by six minutes instead of four.', '46 minutes, with loss 3.6 versus 0.6.', '56 minutes, with loss 5.4 versus 0.4.'],
    answer: 1,
    why: 'For P90, an underestimate pays 0.9 times its absolute error and an overestimate pays 0.1 times its absolute error. That gives 0.9×4 = 3.6 and 0.1×6 = 0.6.',
    choiceFeedback: ['Absolute error would rank them that way. Quantile loss also cares which direction the error goes.', '', 'These swap the weights on underestimation and overestimation.'],
    repair: 'With standard Huber loss and δ = 2, does the loss grow quadratically or linearly between absolute errors of 4 and 6?',
    repairAnswer: 'Linearly. Both are beyond δ, so the loss increases by 2×(6 − 4) = 4.'
  },
  {
    id: 'perceptron-current-row', topic: 'perceptron', skill: 'Trace an example through one full weight update',
    prompt: 'A negative example x = (1, −2) gets perceptron score +3. Use step size 1, labels ±1 and an updated bias. What score does the very same example get just after the mistake update?',
    choices: ['−2.', '+9.', '−3.'],
    answer: 2,
    why: 'For a negative mistake subtract x from the weights and subtract 1 from the bias. The score drops by x·x + 1 = 6, from +3 to −3.',
    choiceFeedback: ['That drops the score by 5 and leaves out the bias update.', 'A negative mistake moves the score down, even though the second coordinate is negative.', ''],
    repair: 'If the same point appears immediately again, is there another perceptron update?',
    repairAnswer: 'No. The new score is negative, so the class is now correct.'
  },
  {
    id: 'logistic-cutoff-on-score', topic: 'logistic', skill: 'Use the logit of the cutoff to draw the boundary',
    prompt: 'A logistic regression has score z = 2x₁ − x₂. You predict positive if the sigmoid probability is at least 0.75. What is the decision boundary?',
    choices: ['2x₁ − x₂ = ln(3).', '2x₁ − x₂ = 0.75.', '2x₁ − x₂ = 0.'],
    answer: 0,
    why: 'Probability 0.75 corresponds to odds 0.75/0.25 = 3. Its logit is ln(3), so the boundary is the straight line with that raw score.',
    choiceFeedback: ['', 'The model score is on the log-odds scale. First convert the probability cutoff.', 'Score zero corresponds to probability 0.5.'],
    repair: 'At z = 1, which class is predicted under cutoffs 0.5 and 0.75?',
    repairAnswer: 'Positive at 0.5 and negative at 0.75, because 0 < 1 < ln(3).'
  },
  {
    id: 'same-side-different-loss', topic: 'svm', skill: 'Distinguish a correct label from a safe margin',
    prompt: 'A point’s signed score y(w·x + b) is 0.8. What are its perceptron loss max(0, −m) and its SVM hinge loss max(0, 1 − m), where m is the signed score?',
    choices: ['0 and 0.', '0 and 0.2.', '0.8 and 0.2.'],
    answer: 1,
    why: 'The signed score is positive, so the perceptron loss is zero. It is still below 1, so the hinge loss is 1 − 0.8 = 0.2.',
    choiceFeedback: ['A correct prediction can still be inside the SVM margin.', '', 'The perceptron loss uses the negative of the signed score.'],
    repair: 'What are the two losses at signed score −0.4?',
    repairAnswer: 'The perceptron loss is 0.4. Hinge loss is 1.4.'
  },
  {
    id: 'tree-generalization-gap', topic: 'fit', skill: 'Diagnose overfitting in a flexible tree',
    prompt: 'On the same training and validation data, a depth-4 tree scores 88% and 81%. A depth-18 tree scores 100% and 72%. Which conclusion is supported?',
    choices: ['Depth 18 is better because its training score is perfect.', 'Depth 4 underfits because its training score is below 100%.', 'Depth 18 fits the training data better but generalizes worse on this split.'],
    answer: 2,
    why: 'The deeper tree improves in-sample accuracy by 12 points and drops 9 points on the unseen validation rows. That is evidence of overfitting on this comparison.',
    choiceFeedback: ['This score only reflects rows the deeper tree already fitted.', 'Imperfect training accuracy alone does not tell you whether a model is too simple.', ''],
    repair: 'What would you try to check whether this pattern is stable across data splits?',
    repairAnswer: 'Compare the two depths on the same five validation folds and inspect the fold scores and their means.'
  },
  {
    id: 'gini-size-matters', topic: 'trees', skill: 'Compare splits using weighted child impurity',
    prompt: 'Cut A makes a child with 2 positives and 0 negatives and a child with 3 positives and 5 negatives. Cut B makes two children of size 5, with 1 and 4 positives respectively. Use Gini = 2p(1 − p). Which cut gives a bigger impurity decrease from the same parent?',
    choices: ['B. Its weighted child Gini is 0.32 versus 0.375.', 'A. Its two Ginis average to about 0.234.', 'A. A pure child always wins.'],
    answer: 0,
    why: 'For A, weighted impurity is (2/10)×0 + (8/10)×2×(3/8)×(5/8) = 0.375. For B each child has Gini 2×0.2×0.8 = 0.32. With the same parent, smaller weighted child Gini means a bigger decrease.',
    choiceFeedback: ['', 'A has unequal child sizes. The child carrying eight points contributes four times as much.', 'Purifying a tiny child can leave most of the data mixed.'],
    repair: 'A different cut has child Ginis 0 and 0.5 with equal child sizes. What is its weighted Gini?',
    repairAnswer: '0.25, because the two Ginis now have equal weights.'
  },
  {
    id: 'tree-route-and-score', topic: 'trees', skill: 'Trace a path and read a leaf’s class fraction',
    prompt: 'If x₁ ≤ 0, a tree goes straight to leaf A. Otherwise it checks x₂ ≤ 1 and uses leaf B if true or C if false. B has 3 positives out of 4 training rows. For (x₁, x₂) = (2, 1), what score and class does the tree give at a positive cutoff of 0.8?',
    choices: ['It reaches C because x₂ equals 1.', 'It reaches B, scores 0.75 and predicts negative.', 'It reaches B, scores 1 and predicts positive.'],
    answer: 1,
    why: 'The first test is false and the second is true, including equality. B’s positive fraction is 3/4. That falls below the specified cutoff even though B has more positives than negatives.',
    choiceFeedback: ['The second test includes equality, so the point goes to B.', '', 'The positive fraction uses all four rows. A majority does not give a score of 1.'],
    repair: 'At a fixed cutoff, can two points that end up in the very same leaf receive different classes?',
    repairAnswer: 'No. They share a leaf score, so the cutoff treats them the same.'
  },
  {
    id: 'rectangular-positive-region', topic: 'trees', skill: 'Combine split conditions into a region',
    prompt: 'A tree first checks x₁ ≤ 1. The left child checks x₂ ≤ 2, and the only positive leaf is the right child of that second check. Which points does the tree predict positive?',
    choices: ['Points with x₁ ≤ 1 or x₂ > 2.', 'Points with x₁ > 1 and x₂ > 2.', 'Points with x₁ ≤ 1 and x₂ > 2.'],
    answer: 2,
    why: 'You must pass the root test and then fail the second test. The path combines x₁ ≤ 1 and x₂ > 2.',
    choiceFeedback: ['The two tests must both select the relevant branch on the path.', 'Points with x₁ > 1 never reach the second test.', ''],
    repair: 'Would the model predict positive at (1, 2) or at (1, 2.1)?',
    repairAnswer: 'Only at (1, 2.1). At x₂ = 2 the second test is still true and leads left.'
  },
  {
    id: 'leaf-minimum-excludes-cut', topic: 'trees', skill: 'Apply the minimum leaf size to both sides of a cut',
    prompt: 'A node has 12 training rows. Cut A creates children of size 2 and 10. Cut B creates children of size 4 and 8. Cut A has the bigger Gini gain. These are the only candidates. The node is eligible to split and the minimum leaf size is 3. Which cut can the tree choose?',
    choices: ['B, because both children meet the leaf-size requirement.', 'A, because its Gini gain is larger.', 'Either, because the parent itself has at least 3 rows.'],
    answer: 0,
    why: 'A fails the constraint because one child has only 2 rows. The learner compares gains only among legal cuts, so B wins.',
    choiceFeedback: ['', 'A has larger gain but would make a child that is too small.', 'The leaf minimum applies separately to both children.'],
    repair: 'If you lower the minimum leaf size to 2, which cut wins?',
    repairAnswer: 'A. Both are now legal and A has higher gain.'
  },
  {
    id: 'tree-choose-leaf-size', topic: 'trees', skill: 'Tune a tree using held-out scores',
    prompt: 'You test two minimum leaf sizes on the same five folds. Size 1 gets 99% mean training accuracy and 76% mean validation accuracy. Size 6 gets 91% and 82%. Which setting would you choose for a final refit if accuracy is the goal?',
    choices: ['Size 1, because its training score is closer to 100%.', 'Size 6, because it does better on validation.', 'Size 1, because more leaves always generalize better.'],
    answer: 1,
    why: 'Only validation accuracy measures performance on the rows held out from each fit. Higher training accuracy for size 1 did not carry over.',
    choiceFeedback: ['The small leaves may be fitting details specific to training.', '', 'More leaves allow more detailed rules, including rules driven by noise.'],
    repair: 'After picking size 6, may all five development folds be used to fit the final tree?',
    repairAnswer: 'Yes. The separate final test set is still held out.'
  },
  {
    id: 'xor-zero-gain-first-split', topic: 'trees', skill: 'Distinguish what a tree can represent from what greedy fitting finds',
    prompt: 'The four corners (±1, ±1) have positive labels only when their coordinate signs differ. For a split x₁ ≤ 0, what happens to Gini impurity? Each child has two rows.',
    choices: ['Gini drops from 0.5 to 0.', 'Gini drops from 0.5 to 0.25.', 'Gini stays at 0.5.'],
    answer: 2,
    why: 'The root has two positives and two negatives. Each child has one positive and one negative, so Gini is 0.5 before and after the cut.',
    choiceFeedback: ['Neither child is pure. You need a second split using the other coordinate.', 'Splitting the row count in half leaves each child’s class proportions unchanged.', ''],
    repair: 'If a greedy learner requires a strictly positive gain, will it fit these labels? Can a depth-two tree represent them?',
    repairAnswer: 'That learner stops at the root. A depth-two tree can represent the labels by making the zero-gain cut and then splitting on x₂ in each child.'
  },
  {
    id: 'cutoff-tree-versus-logistic', topic: 'trees', skill: 'Compare scores, boundaries and fitting rules',
    prompt: 'You raise the positive-score cutoff on a fitted tree and on logistic regression with the two original coordinates as features. You leave both fits in place. Which change can the tree make?',
    choices: ['A whole leaf can switch class together because every point in that leaf has the same score.', 'A split threshold inside the tree must move to a new feature value.', 'The tree must update a shared weight vector the way logistic regression does during training.'],
    answer: 0,
    why: 'A fitted tree stores class fractions in leaves. The prediction cutoff can flip an entire leaf. Its split rules stay fixed. A logistic model instead thresholds a continuous score with a linear boundary in these features.',
    choiceFeedback: ['', 'The prediction cutoff acts on the leaf score after routing. The split threshold is part of the fit.', 'A tree fits by selecting cuts and storing class counts. It has no shared feature-weight vector.'],
    repair: 'A leaf scores 0.6. Which class does it give at cutoffs 0.5 and 0.7?',
    repairAnswer: 'Positive at 0.5 and negative at 0.7 for every point in that leaf.'
  }
];

const alternatives = [
  {
    replaces: 'depth-selection-isolation', id: 'validation-fold-coverage', topic: 'cv', skill: 'Distinguish training fits from held-out predictions',
    prompt: 'You compare two leaf sizes with five equal folds on 80 development examples. For one leaf size, how many fits are made, and how many held-out predictions is each example used for?',
    choices: ['One fit and five predictions per example.', 'Five fits and one held-out prediction per example.', 'Five fits and four held-out predictions per example.'],
    answer: 1, why: 'There is one fit per fold. Each example is in the validation fold once and in the training folds for four fits.',
    choiceFeedback: ['Each rotation must refit the tree.', '', 'Four appearances are in training. The fifth is the held-out one.'],
    repair: 'How many examples fit the tree in one fold?', repairAnswer: '64. One fold of 16 is held out.'
  },
  {
    replaces: 'misses-cost-more', id: 'false-alarm-denominator', topic: 'metrics', skill: 'Use the denominator that matches the metric',
    prompt: 'There are 12 actual positives and 88 actual negatives. The classifier flags 9 of the positives and 11 of the negatives. What are recall and false-positive rate?',
    choices: ['45% and 55%.', '75% and 55%.', '75% and 12.5%.'],
    answer: 2, why: 'Recall is 9/12. False-positive rate is 11/88. Each denominator counts the actual class relevant to the question.',
    choiceFeedback: ['These divide both counts by 20 flagged rows.', 'Fifty-five percent is the false share among flagged rows. FPR uses all actual negatives.', ''],
    repair: 'What is precision?', repairAnswer: '9/20 = 45%. It uses all flagged rows as its denominator.'
  },
  {
    replaces: 'pooled-demand-error', id: 'weight-volume-change', topic: 'forecast', skill: 'Predict how pooled error changes when volume shifts',
    prompt: 'A small depot’s error rate is 30% and a large depot’s is 10%. The large depot grows, while each depot’s percentage error stays the same. What happens to MAPE and WMAPE across the two depots?',
    choices: ['MAPE stays the same. WMAPE falls.', 'Both rise.', 'MAPE falls. WMAPE stays the same.'],
    answer: 0, why: 'The two depot rates are unchanged, so their simple mean is unchanged. The pooled rate moves toward 10% because more of the total comes from the lower-error depot.',
    choiceFeedback: ['', 'The simple mean uses the same two numbers. The lower-error depot gets more weight only in WMAPE.', 'MAPE gives one vote to each depot, independent of size.'],
    repair: 'If the depots later have equal volumes, what is WMAPE?', repairAnswer: '20%, the equally weighted average of 30% and 10%.'
  },
  {
    replaces: 'perceptron-current-row', id: 'still-needs-correction', topic: 'perceptron', skill: 'Check whether one update fixes the next prediction',
    prompt: 'A positive example x = (2, 1) has score −8. Use step size 1 and update the bias. If the example appears twice in a row, what happens on the second visit?',
    choices: ['There is no update because the first visit already updated it.', 'It gets score −2 and triggers another update.', 'It gets score +2, so there is no update.'],
    answer: 1, why: 'The first update adds x·x + 1 = 6 to this point’s score. That leaves −2, so the second visit still misclassifies it.',
    choiceFeedback: ['The rule checks the current sign each visit.', '', 'Adding six to minus eight still gives a negative number.'],
    repair: 'What score would a third visit see?', repairAnswer: '+4. The second update adds another six.'
  },
  {
    replaces: 'logistic-cutoff-on-score', id: 'odds-lower-logit', topic: 'logistic', skill: 'Convert a logit shift through odds to probability',
    prompt: 'A fitted positive probability is 0.8. A change in one input subtracts ln(2) from the score. What is the new positive probability?',
    choices: ['0.4.', '2/3.', '0.8 − ln(2).'],
    answer: 1, why: 'The original odds are 4. The logit reduction divides the odds by 2, giving odds 2 and probability 2/3.',
    choiceFeedback: ['The factor of two applies to odds.', '', 'The change is additive on the logit scale.'],
    repair: 'Would doubling initial odds of 0.5 reach probability 0.5?', repairAnswer: 'Yes. Doubling gives odds 1, and 1/(1 + 1) is 0.5.'
  },
  {
    replaces: 'logistic-cutoff-on-score', id: 'probability-error-gradient', topic: 'logistic', skill: 'Use the probability error to update a model',
    prompt: 'A logistic model sees x = 3, y = 1, and estimated probability p = 0.6. Take one unregularized gradient step of size 0.5. Using score derivative p − y, what happens to the bias?',
    choices: ['It increases by 0.2.', 'It decreases by 0.2.', 'It stays the same because the predicted class is correct.'],
    answer: 0, why: 'The bias derivative is p − y = −0.4. Subtracting 0.5 times that derivative adds 0.2.',
    choiceFeedback: ['', 'Gradient descent subtracts the negative derivative.', 'Log loss still changes when a correct probability is below 1.'],
    repair: 'How much does the weight change in the same step?', repairAnswer: 'It increases by 0.6. Multiply the score derivative by x = 3 before applying the step.'
  },
  {
    replaces: 'same-side-different-loss', id: 'compare-two-linear-boundaries', topic: 'svm', skill: 'Separate boundary position from geometric margin',
    prompt: 'Negatives on a number line are at −8 and −1, and positives at 3 and 10. Two separators at 0 and 1 both classify every point correctly. Which does the hard-margin SVM prefer?',
    choices: ['0, because zero is always the threshold.', 'Either, because both training accuracies are 100%.', '1, because its distance to the closest point is larger.'],
    answer: 2, why: 'At 0 the closest point is one unit away. At 1 the points −1 and 3 are both two units away. The SVM maximizes the smaller distance.',
    choiceFeedback: ['The score threshold is zero, but the point on the input axis where that score occurs depends on weights and bias.', 'The SVM uses margin to choose among separating thresholds.', ''],
    repair: 'If the positive point at 3 moves to 5, what is the new midpoint?', repairAnswer: '2, halfway between −1 and 5.'
  },
  {
    replaces: 'tree-generalization-gap', id: 'tree-underfits-both', topic: 'fit', skill: 'Distinguish a small gap from a good fit',
    prompt: 'A stump scores 62% on training and 61% on validation. A depth-5 tree scores 87% and 82%. A depth-20 tree scores 100% and 74%. Which reading fits these numbers?',
    choices: ['The stump is safest because its gap is smallest.', 'Depth 5 works best on validation. The stump struggles in training and depth 20 overfits relative to depth 5.', 'Depth 20 wins because the training set is larger than the validation set.'],
    answer: 1, why: 'Compare unseen scores on the same rows. The smallest gap can occur when a model struggles everywhere. The highest training score can come from fitting sample-specific details.',
    choiceFeedback: ['A small gap can mean both scores are low.', '', 'Training data chose the splits, so training accuracy does not settle generalization.'],
    repair: 'If depth 20 also scored 85% on validation, which tree would win this comparison?', repairAnswer: 'Depth 20, because 85% would be the highest validation accuracy.'
  }
];

const byPriorTopic = new Map(['cv','metrics','forecast','perceptron','logits','logistic','svm','fit']
  .map((topic,index) => [topic,alternatives[index]]));

export function reviewQuestions(prior) {
  if (!Number.isFinite(Date.parse(prior?.completedAt)) || !prior.answers || !prior.unsure) return core;
  const previous = day8Questions(prior.questionIds);
  if (!previous) return core;
  let best = null;
  let priority = 0;
  for (const [topic, alternative] of byPriorTopic) {
    const answered = previous.filter(q => q.topic === topic &&
      Number.isInteger(prior.answers[q.id]) && q.choices[prior.answers[q.id]]);
    const weight = answered.reduce((sum,q) => sum + (prior.answers[q.id] === q.answer
      ? Number(Boolean(prior.unsure[q.id])) : 2),0);
    const rate = answered.length ? weight / answered.length : 0;
    if (rate > priority) {
      best = alternative;
      priority = rate;
    }
  }
  return best ? core.map(q => q.id === best.replaces ? best : q) : core;
}

export function fromSavedIds(ids) {
  if (!Array.isArray(ids) || ids.length !== core.length) return null;
  const selected = ids.map((id,i) => id === core[i].id ? core[i] :
    alternatives.find(q => q.id === id && q.replaces === core[i].id));
  return selected.every(Boolean) && selected.filter((q,i) => q !== core[i]).length <= 1 ? selected : null;
}
