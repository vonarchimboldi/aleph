import {fromSavedIds as day7Questions, topics as previousTopics} from "./days-1-7-bank.mjs";

export const topics={...previousTopics,svm:"Support vector machines"};

export const core=[
  {
    id:"smaller-gap-higher-error",topic:"fit",skill:"Compare the gap and the validation error",
    prompt:"Three trip-duration models have training and validation MAEs in minutes. A gives 11 and 12. B gives 5 and 6. C gives 1 and 8. Which reading fits the results?",
    choices:["A is safest because its two errors are close.","B is best on validation. A struggles even on training data, while C’s low training error does not carry over.","C is best because it has the lowest training error."],
    answer:1,
    why:"B has the lowest held-out error. A’s high training error suggests underfitting. C does much better on training than validation, which suggests overfitting.",
    choiceFeedback:["A small gap can occur when both errors are high.","","Training examples already influenced the fit. Compare all three on the same held-out data."],
    repair:"If C’s validation error fell to 4, which model would the validation results favour?",
    repairAnswer:"C. Its validation MAE would then be the smallest."
  },
  {
    id:"cv-pipeline-svm",topic:"cv",skill:"Fit preprocessing in the correct split",
    prompt:"You want to choose the SVM penalty C with five-fold cross-validation and a separate final test set. Each feature is standardized. Which procedure is valid?",
    choices:["Fit the scaler on each training fold and apply it to that fold’s validation examples. Choose C by validation score, refit on all development data, then test once.","Fit the scaler on all development examples before splitting so every fold uses the same numbers.","Try different C values on the final test set and report the highest score."],
    answer:0,
    why:"Each validation group should be unseen during its fit, including the preprocessing. Cross-validation chooses C. The final test estimates performance for the selected pipeline.",
    choiceFeedback:["","Validation data would influence the feature means and scales used in training.","That makes the test data part of the selection process."],
    repair:"With 50 development examples in equal folds, how many rows fit the scaler inside one fold?",
    repairAnswer:"40. Ten examples are held out for that fold."
  },
  {
    id:"f1-from-alert-counts",topic:"metrics",skill:"Use the right denominators for precision, recall and F1",
    prompt:"Of 100 trips, 20 are late. An alert catches 15 late trips and flags 10 on-time trips. What are precision, recall and F1 for the late class?",
    choices:["75%, 60%, about 67%.","60%, 75%, 85%.","60%, 75%, about 67%."],
    answer:2,
    why:"Precision is 15/25 and recall is 15/20. There are 5 false negatives. F1 is 30/(30 + 10 + 5), or about 67%.",
    choiceFeedback:["Precision divides by alerts. Recall divides by actual late trips.","85% is the accuracy, from 15 true positives and 70 true negatives out of 100.",""],
    repair:"If 10 more false alarms are added while true positives stay at 15, what happens to recall and F1?",
    repairAnswer:"Recall stays at 75%. F1 falls to 30/(30 + 20 + 5), about 55%."
  },
  {
    id:"auc-versus-operating-cost",topic:"metrics",skill:"Choose an operating point using the costs of both errors",
    prompt:"On one set of scores, cutoff A gives 3 missed positives and 12 false alarms. Cutoff B gives 6 missed positives and 4 false alarms. A miss costs 2 and a false alarm costs 1. Which cutoff minimizes cost, and what happens to ROC AUC?",
    choices:["B is cheaper. ROC AUC stays the same.","A is cheaper. ROC AUC stays the same.","B is cheaper and ROC AUC rises."],
    answer:0,
    why:"A costs 2×3 + 12 = 18. B costs 2×6 + 4 = 16. The ranking of the same scores is unchanged, so ROC AUC is unchanged.",
    choiceFeedback:["","A saves three misses at cost 2 each, but adds eight false alarms.","ROC AUC uses the ranking across thresholds. Picking one cutoff leaves the scores and ranking unchanged."],
    repair:"At what cost per miss do these cutoffs tie?",
    repairAnswer:"8/3. Set 3c + 12 = 6c + 4."
  },
  {
    id:"forecast-squared-versus-absolute",topic:"forecast",skill:"Compare how MAE and RMSE treat a large miss",
    prompt:"The absolute errors of two ETA models are A: 0, 0, 8 minutes and B: 4, 4, 4 minutes. Which result is correct?",
    choices:["A has lower MAE and lower RMSE.","A has lower MAE, and B has lower MSE and RMSE.","A has lower MSE, and B has lower RMSE."],
    answer:1,
    why:"A’s MAE is 8/3, below B’s 4. A’s MSE is 64/3, above B’s 16. Square root preserves the MSE ordering and puts the units back in minutes.",
    choiceFeedback:["The squared 8-minute miss contributes 64 to A’s MSE numerator.","","Square root is increasing. MSE and RMSE rank the same set of models in the same order."],
    repair:"How large would A’s only error need to be to tie B on RMSE?",
    repairAnswer:"4√3 minutes, since its squared error divided by 3 must equal 16."
  },
  {
    id:"forecast-volume-weights",topic:"forecast",skill:"Distinguish an average of percentages from a ratio of totals",
    prompt:"Two depots have actual demand 20 and 80. Their forecasts have absolute errors of 6 and 4. What are ordinary MAPE and WMAPE, where WMAPE uses total absolute error divided by total demand?",
    choices:["Both are 10%.","MAPE 10%, WMAPE 17.5%.","MAPE 17.5%, WMAPE 10%."],
    answer:2,
    why:"The depots have percentage errors of 30% and 5%. MAPE gives them equal weight, so it is 17.5%. WMAPE pools the counts, giving (6 + 4)/(20 + 80) = 10%.",
    choiceFeedback:["Only the ratio of totals gives 10%.","These exchange the equally weighted average and the volume-weighted result.",""],
    repair:"What happens to WMAPE if the larger depot gains share and keeps its lower percentage error?",
    repairAnswer:"It moves toward the larger depot’s 5% error rate."
  },
  {
    id:"perceptron-positive-correction",topic:"perceptron",skill:"Track one positive-example update",
    prompt:"A positive example x = (1, 2) has perceptron score −4. Use labels ±1, step size 1 and an updated bias. What score does this same example receive after one update?",
    choices:["+2.","+1.","−10."],
    answer:0,
    why:"Add x to the weights and 1 to the bias. The same point’s score increases by x·x + 1 = 6, from −4 to +2.",
    choiceFeedback:["","The weight update adds 5. The bias contributes one more.","For a missed positive the update moves the score upward."],
    repair:"If this point is seen again immediately, will the ordinary perceptron update?",
    repairAnswer:"No. The score is positive and the label is positive."
  },
  {
    id:"logistic-odds-multiplier",topic:"logits",skill:"Read an additive logit change as an odds multiplier",
    prompt:"The starting positive probability is 0.60. An extra unit of one feature, with all other features fixed, subtracts ln(3) from the logit. What is the resulting probability?",
    choices:["0.20.","1/3.","0.60."],
    answer:1,
    why:"The original odds are 0.60/0.40 = 1.5. Subtracting ln(3) divides the odds by 3, giving 0.5. Odds of 0.5 give probability 0.5/(1 + 0.5) = 1/3.",
    choiceFeedback:["Dividing the probability by 3 skips the conversion to odds.","","A change to the logit changes the probability through the sigmoid."],
    repair:"Does the change move the example across the cutoff p = 0.5?",
    repairAnswer:"Yes. The probability moves from 0.60 to 1/3."
  },
  {
    id:"one-row-logistic-update",topic:"logistic",skill:"Compute a logistic update on a correctly classified negative",
    prompt:"A negative example has y = 0, feature x = 2 and fitted positive probability p = 0.25. For one logistic gradient step with learning rate 0.4 and no penalty, how do its weight w and bias b change?",
    choices:["w decreases by 0.1 and b decreases by 0.2.","Both stay unchanged because the example is classified correctly at cutoff 0.5.","w decreases by 0.2 and b decreases by 0.1."],
    answer:2,
    why:"The derivative for the score is p − y = 0.25. The weight derivative multiplies by x, giving 0.5. The step subtracts 0.4×0.5 from w and 0.4×0.25 from b.",
    choiceFeedback:["Weight gets the extra factor of x. Bias uses the score derivative directly.","Log loss still penalizes the 0.25 probability assigned to the wrong class.",""],
    repair:"Which way would the bias move if the same point’s true label were y = 1?",
    repairAnswer:"Up by 0.3, since the step subtracts 0.4×(0.25 − 1)."
  },
  {
    id:"max-margin-midpoint",topic:"svm",skill:"Find a maximum-margin separator and its support vectors",
    prompt:"On a line, negatives are at −5 and −2, and positives are at 4 and 9. Which threshold and one-sided distance to its nearest training point does the hard-margin SVM choose?",
    choices:["Threshold 1, distance 3.","Threshold 2, distance 2.","Threshold 1, distance 6."],
    answer:0,
    why:"The closest opposing points are −2 and 4. Their midpoint is 1, and each is 3 units away. Moving the threshold toward either point reduces the smaller distance.",
    choiceFeedback:["","At threshold 2 the positive point at 4 is only 2 units away. Centering the gap improves that distance.","6 is the full gap between the support vectors. The question asks for the distance from the boundary to the nearest one."],
    repair:"Which move shifts the optimal boundary, moving 9 to 12 or moving 4 to 3?",
    repairAnswer:"Moving 4 to 3. The new nearest opposing points are −2 and 3, so the threshold moves to 0.5."
  },
  {
    id:"svm-score-versus-distance",topic:"svm",skill:"Separate the raw score from geometric distance",
    prompt:"A positive training point is at x = (0, 2). An SVM uses w = (3, 4) and b = −5. What is this point’s distance to the decision boundary w·x + b = 0?",
    choices:["3.","0.6.","1.6."],
    answer:1,
    why:"The score at the point is 3×0 + 4×2 − 5 = 3. Divide its magnitude by the length of the normal vector, √(3² + 4²) = 5, to get distance 0.6.",
    choiceFeedback:["3 is the raw score. Distance divides by the normal vector’s length.","","1.6 comes from 8/5 and omits the bias when computing the score."],
    repair:"If you multiply both w and b by 2, what happens to the distance and predicted class?",
    repairAnswer:"Both stay the same. The raw score and the normal vector’s length both double."
  },
  {
    id:"hinge-correct-and-close",topic:"svm",skill:"Recognize hinge loss on a correctly classified point",
    prompt:"A point has signed score m = y(w·x + b) = 0.3. What are its perceptron criterion max(0, −m) and SVM hinge loss max(0, 1 − m)?",
    choices:["0 and 0.","0.3 and 0.7.","0 and 0.7."],
    answer:2,
    why:"The point is correctly classified because m is positive. The perceptron criterion is zero, while the hinge charges 1 − 0.3 = 0.7 because the point is inside the margin.",
    choiceFeedback:["Correct classification requires m > 0. A zero hinge loss requires m ≥ 1.","The perceptron criterion uses −m, so it is zero here.",""],
    repair:"Compute the two losses if the signed score falls to −0.25.",
    repairAnswer:"The perceptron criterion is 0.25. The hinge loss is 1.25."
  },
  {
    id:"svm-hinge-weight-step",topic:"svm",skill:"Combine weight shrinkage and a hinge update",
    prompt:"Start with w = 1 and b = 0. The sole example in this step has x = 0.6 and y = +1. Take one step on hinge loss plus λw²/2 with learning rate 0.2 and λ = 0.5. The bias is unpenalized. What are the new w and b?",
    choices:["w = 1.02, b = 0.20.","w = 1.12, b = 0.20.","w = 0.90, b = 0."],
    answer:0,
    why:"The signed score is 0.6, so the hinge is active. Weight decay gives (1 − 0.2×0.5)×1 = 0.90. The example adds 0.2×0.6 = 0.12 to w and 0.2 to b.",
    choiceFeedback:["","This includes the example’s contribution and leaves out weight decay.","This applies the weight decay only. Because 0.6 is below one, the example also contributes."],
    repair:"Starting from the same w and b, what if x = 2 and y = +1?",
    repairAnswer:"The signed score is 2. The hinge is inactive. Only weight decay applies, giving w = 0.9 and b = 0."
  },
  {
    id:"soft-margin-c-tradeoff",topic:"svm",skill:"Read the trade-off between the weight norm and training violations",
    prompt:"A soft-margin SVM minimizes ½‖w‖² + C×(sum of hinge losses). One mislabeled point sits deep in the other class. What does lowering C do?",
    choices:["It makes each violation more expensive, so the point has more influence.","It lowers the price of violations relative to the weight norm. The model can tolerate the bad point to keep a wider margin.","It changes a linear kernel into a nonlinear kernel."],
    answer:1,
    why:"C multiplies the training losses. A smaller C gives those losses less influence compared with the size of w. That makes it easier to accept a margin violation or a training error.",
    choiceFeedback:["A lower multiplier makes a given violation cheaper.","","C changes the fit within the chosen feature space. The kernel determines the feature space."],
    repair:"Which dataset would you use to choose C if the goal is useful predictions on unseen examples?",
    repairAnswer:"Use validation data or cross-validation to choose C. Use a reserved test set to evaluate the selected fit."
  },
  {
    id:"xor-feature-and-kernel",topic:"svm",skill:"Explain what changes the family of decision boundaries",
    prompt:"Four points at (±1, ±1) follow XOR, with label positive when the coordinates have opposite signs. Which explanation correctly describes why a quadratic kernel can help?",
    choices:["Hinge loss can curve a boundary even when the model uses only x₁ and x₂.","A new score cutoff makes one straight line split the two diagonals.","The kernel can give the effect of a product feature x₁x₂. A line in those features can separate classes that a line in the original plane cannot."],
    answer:2,
    why:"The two diagonals share a midpoint, so no straight line separates them. The product is −1 for both positives and +1 for both negatives. The quadratic kernel computes feature-space inner products that include this interaction. Adding the product explicitly also lets the perceptron and logistic regression represent the separator.",
    choiceFeedback:["Changing the loss changes which separator is chosen within the available class of functions.","Changing the cutoff still gives a straight line with a linear score.",""],
    repair:"For f(x) = −x₁x₂, what score and class do you get at (−0.4, 0.6) using cutoff 0?",
    repairAnswer:"The score is +0.24, so the predicted class is positive."
  }
];

const alternatives=[
  {
    replaces:"smaller-gap-higher-error",id:"neighbor-smoothing-check",topic:"fit",skill:"Choose an amount of smoothing on held-out data",
    prompt:"A 1-nearest-neighbour model has training error 0% and validation error 23%. A 5-nearest-neighbour model has training error 6% and validation error 14%. A 40-nearest-neighbour model has training error 19% and validation error 21%. Which would you choose?",
    choices:["1 neighbour.","5 neighbours.","40 neighbours."],
    answer:1,why:"Five neighbours gives the lowest held-out error. One neighbour is the best training fit, and averaging 40 neighbours appears to erase useful detail.",
    choiceFeedback:["A zero training error can reflect memorization.","","More smoothing can make the model too simple."],
    repair:"How would you compare 5 and 7 neighbours fairly?",repairAnswer:"Evaluate both on the same validation splits."
  },
  {
    replaces:"cv-pipeline-svm",id:"holdout-or-five-fold",topic:"cv",skill:"Count which observations receive held-out predictions",
    prompt:"You have 40 development examples. A single split holds out 8. Five-fold cross-validation holds out a different group of 8 in each fold. How many distinct examples receive a held-out prediction in the two procedures?",
    choices:["8 and 40.","8 and 8.","40 and 40."],
    answer:0,why:"The single split only scores its eight held-out rows. The five disjoint validation groups cover all 40 rows.",
    choiceFeedback:["","Each fold supplies predictions for a different group of eight.","Training rows in the single split were used to fit its model."],
    repair:"With leave-one-out, how many fits are needed and how many rows train each fit?",repairAnswer:"40 fits, with 39 rows in each training set."
  },
  {
    replaces:"auc-versus-operating-cost",id:"auc-budget-decision",topic:"metrics",skill:"Select a model at the operating point you need",
    prompt:"At the required false-positive-rate limit of 5%, model A can reach recall 65% and model B can reach recall 52%. Their ROC AUCs are 0.83 and 0.88 respectively. If the goal is to catch more positives while respecting the limit, which model do you choose?",
    choices:["Model B because its AUC is higher.","Either because they use the same false-positive limit.","Model A because its recall is higher at that limit."],
    answer:2,why:"Compare classifiers at the operating point that matches your goal. Model A catches more positives while respecting the same false-positive limit.",
    choiceFeedback:["ROC curves can cross. Higher overall AUC does not guarantee higher recall at a specific budget.","Both meet the limit, but they differ in recall.",""],
    repair:"What belongs in the denominator of false-positive rate?",repairAnswer:"All actual negatives in the evaluation set."
  },
  {
    replaces:"forecast-volume-weights",id:"late-eta-loss-choice",topic:"forecast",skill:"Match the loss to the direction of costly errors",
    prompt:"A trip actually takes 40 minutes. You are fitting a P80 ETA. Compare forecasts of 35 and 45 minutes. Which has higher pinball loss?",
    choices:["35 minutes, with loss 4 versus 1.","45 minutes, with loss 4 versus 1.","They tie at 5 because both errors are five minutes."],
    answer:0,why:"Underestimating by 5 gets weight 0.8 for P80. Overestimating by 5 gets weight 0.2, so the two losses are 4 and 1.",
    choiceFeedback:["","P80 penalizes underestimation more.","Equal absolute errors tie under MAE. Here the direction matters."],
    repair:"With standard Huber loss and δ = 2, how much more loss does an absolute error of 6 cost than an error of 5?",repairAnswer:"2 units. Both errors lie in the linear part of Huber loss, with slope δ."
  },
  {
    replaces:"perceptron-positive-correction",id:"perceptron-two-visits",topic:"perceptron",skill:"Check whether a weight update is enough to fix the class",
    prompt:"A negative example x = (2, 0) has perceptron score +7. With step size 1 and an updated bias, what happens after one update?",
    choices:["The score becomes +3.","The score becomes +2, and a second visit still triggers an update.","The score becomes −7, so the first update always fixes the class."],
    answer:1,why:"The same point’s score decreases by x·x + 1 = 5. It still has the wrong sign, so another visit triggers an update.",
    choiceFeedback:["The bias decreases by one in addition to the weight effect.","","The update moves the score in the desired direction. One move can be too small to fix the prediction."],
    repair:"If the very next example is the same point, what score does it receive after the second update?",repairAnswer:"−3. The second visit subtracts five more."
  },
  {
    replaces:"logistic-odds-multiplier",id:"odds-to-midpoint-logit",topic:"logits",skill:"Read positive odds and sigmoid slope",
    prompt:"A positive class has fitted odds of 1 to 4. Which probability and comparison to the sigmoid slope at z = 0 are correct?",
    choices:["0.25, and the slope is larger.","0.80, and the slope is smaller.","0.20, and the slope is smaller."],
    answer:2,why:"One positive part out of five gives p = 0.20. The slope p(1 − p) is 0.16, below its value of 0.25 at z = 0.",
    choiceFeedback:["Odds of 1/4 compare positive to negative. Probability compares positive to the total.","This is the probability of the other class.",""],
    repair:"What logit corresponds to positive odds 1 to 4?",repairAnswer:"ln(1/4), a negative number."
  },
  {
    replaces:"one-row-logistic-update",id:"boundary-on-score-scale",topic:"logistic",skill:"Convert a probability cutoff into a linear score boundary",
    prompt:"A fitted logistic model has score z = x₁ − 2x₂. The positive probability cutoff is raised from 0.5 to 0.8. What is the new boundary?",
    choices:["x₁ − 2x₂ = ln(4).","x₁ − 2x₂ = 0.8.","x₁ − 2x₂ = 0."],
    answer:0,why:"Probability 0.8 has odds 4 and logit ln(4). The new cutoff moves the boundary without changing the fitted probabilities.",
    choiceFeedback:["","0.8 is the probability cutoff. The score lies on the log-odds scale.","Zero is the logit for the old cutoff of 0.5."],
    repair:"What class does a point with score z = 1 get under the two cutoffs?",repairAnswer:"Positive at cutoff 0.5 and negative at cutoff 0.8, since 1 is below ln(4)."
  }
];

export function reviewQuestions(prior) {
  if (!Number.isFinite(Date.parse(prior?.completedAt)) || !prior.answers || !prior.unsure) return core;
  const previous=day7Questions(prior.questionIds);
  if (!previous) return core;
  const areas=alternatives.map(alternative=>{
    const answered=previous.filter(q=>q.topic===alternative.topic &&
      Number.isInteger(prior.answers[q.id]) && q.choices[prior.answers[q.id]]);
    const weight=answered.reduce((sum,q)=>
      sum+(prior.answers[q.id]===q.answer ? Number(Boolean(prior.unsure[q.id])) : 2),0);
    return {alternative,priority:answered.length ? weight/answered.length : 0};
  });
  const [focus]=areas.sort((a,b)=>b.priority-a.priority);
  if (!focus.priority) return core;
  return core.map(q=>q.id===focus.alternative.replaces ? focus.alternative : q);
}

export function fromSavedIds(ids) {
  if (!Array.isArray(ids) || ids.length!==core.length) return null;
  const selected=ids.map((id,i)=>id===core[i].id ? core[i] :
    alternatives.find(q=>q.id===id && q.replaces===core[i].id));
  return selected.every(Boolean) && selected.filter((q,i)=>q!==core[i]).length<=1 ? selected : null;
}
