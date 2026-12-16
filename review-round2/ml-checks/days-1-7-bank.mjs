import {fromSavedIds as previousQuestions, topics as earlierTopics} from "./days-1-6-bank.mjs";

export const topics = {...earlierTopics, logistic:"Fitting and using logistic regression"};

export const core = [
  {
    id:"degree-on-held-out-trips",topic:"fit",skill:"Read training and validation error together",
    prompt:"A constant, a line, and a degree-12 polynomial get training MAEs of 9, 4, and 1 minute. Their validation MAEs are 10, 5, and 8 minutes. What should you conclude?",
    choices:["Choose the polynomial because its training error is lowest.","Choose the line. The constant struggles on both sets, and the polynomial’s training improvement does not carry over.","Choose the constant because its training and validation errors are closest."],
    answer:1,
    why:"The line has the smallest validation error. The constant’s high training error suggests underfitting. The polynomial fits the training data very closely and does worse on unseen validation trips.",
    choiceFeedback:["The training score rewards fitting trips the model already saw. Compare on held-out trips.","","A small gap can occur when both errors are high."],
    repair:"If the polynomial’s validation MAE fell to 4, which model would the validation evidence now favour?",
    repairAnswer:"The polynomial. Its measured validation error of 4 is the lowest. Check the final choice on a separate test set."
  },
  {
    id:"cv-fold-fit-counts",topic:"cv",skill:"Count model fits and held-out predictions",
    prompt:"You have 60 development examples and one fixed model setting. A single holdout uses 48 for training. How do five-fold cross-validation and leave-one-out differ?",
    choices:["Five-fold fits five times on 48 examples each. Leave-one-out fits 60 times on 59 each.","Five-fold fits once on all 60. Leave-one-out fits once on 59.","Five-fold trains on 12 examples per fit. Leave-one-out trains on one example per fit."],
    answer:0,
    why:"Each five-fold fit holds out a different group of 12. Each leave-one-out fit holds out one example. Both methods give every example one prediction from a fit that excluded it.",
    choiceFeedback:["","A new held-out group needs a fresh fit.","Those values describe the held-out sets. The other examples train the model."],
    repair:"How many examples receive held-out predictions in the single 48/12 split and in five-fold cross-validation?",
    repairAnswer:"12 in the single split and all 60 in five-fold cross-validation."
  },
  {
    id:"scaler-and-final-test",topic:"cv",skill:"Keep feature scaling and model selection inside development data",
    prompt:"You will compare two regularization settings for logistic regression. Your pipeline standardizes both features. What should you do?",
    choices:["Estimate the feature means and spreads on all development rows before making the folds.","Fit inside each training fold, then try both settings on the final test set and choose the winner.","Fit the scaler in each training fold, choose the setting using validation scores, refit on all development rows, and evaluate once on the test set."],
    answer:2,
    why:"The held-out rows should play the role of unseen examples. Estimate the scaler and model from each training fold. Use validation scores to choose, then reserve the final test for that chosen pipeline.",
    choiceFeedback:["Validation rows can influence the scaler even if you never look at their labels.","The final test is then part of model selection. Its winning score is a selected result.",""],
    repair:"Once you refit on all development data, what scaler do you use for a final test row?",
    repairAnswer:"Use the scaler fitted on all development data. Apply it to the test row without learning new means or spreads from the test set."
  },
  {
    id:"family-of-classification-counts",topic:"metrics",skill:"Compute precision, recall and F1 from counts",
    prompt:"Of 120 trips, 30 actually arrive late. An alert catches 18 late trips and flags 6 on-time trips. What are precision, recall and F1 for the late class?",
    choices:["60%, 75%, about 67%.","75%, 60%, about 67%.","75%, 60%, 85%."],
    answer:1,
    why:"There are 24 alerts and 30 actual late trips. Precision is 18/24 and recall is 18/30. With 12 false negatives, F1 is 36/(36 + 6 + 12), about 67%.",
    choiceFeedback:["Precision uses all alerts. Recall uses all actual late trips. These values are swapped.","","85% is accuracy, from 18 true positives plus 84 true negatives out of 120."],
    repair:"If a new cutoff leaves 18 true positives and raises false alarms to 12, which of precision and recall changes?",
    repairAnswer:"Precision falls from 18/24 to 18/30. Recall stays 18/30."
  },
  {
    id:"cutoff-with-real-cost",topic:"metrics",skill:"Choose a cutoff by the cost of both errors",
    prompt:"On the same scored validation set, cutoff A gives 3 false negatives and 15 false positives. Cutoff B gives 7 false negatives and 4 false positives. A false negative costs 3 and a false positive costs 1. Which cutoff should you use to minimize measured cost?",
    choices:["A, because its total cost is 24.","B, because false alarms fall from 15 to 4.","They tie, because both cutoffs use identical scores."],
    answer:0,
    why:"A costs 3×3 + 15 = 24. B costs 3×7 + 4 = 25. By these costs, A is slightly cheaper.",
    choiceFeedback:["","B saves 11 false alarms at a cost of four additional misses. Those misses cost 12, so B costs one more overall.","The ranking is unchanged. The fixed-cutoff false positives and false negatives can differ."],
    repair:"At what false-negative cost would the two cutoffs tie if a false positive still costs 1?",
    repairAnswer:"2.75. Set 3c + 15 = 7c + 4, so 4c = 11."
  },
  {
    id:"one-large-eta-miss",topic:"forecast",skill:"Explain how error size affects MAE and RMSE",
    prompt:"Two ETA models make absolute errors in minutes. A has 1, 1, 1, 9. B has 4, 4, 4, 4. Which model is better under each metric?",
    choices:["A wins on both MAE and RMSE.","B wins on MSE, but A wins on RMSE after taking the square root.","A wins on MAE. B wins on MSE and RMSE."],
    answer:2,
    why:"A has MAE 3 and MSE 21, while B has MAE 4 and MSE 16. RMSE takes the square root of MSE, so B also has the smaller RMSE.",
    choiceFeedback:["The 9-minute miss contributes 81 to the squared-error total and makes A lose on RMSE.","Square root preserves the order of nonnegative values. MSE and RMSE rank these models the same way.",""],
    repair:"Return the RMSEs to minutes. What are they?",
    repairAnswer:"For A, √21 ≈ 4.58 minutes. For B, √16 = 4 minutes."
  },
  {
    id:"volume-weighted-depot-errors",topic:"forecast",skill:"Choose between an average of rates and a ratio of totals",
    prompt:"Two depots had actual volumes of 25 and 75 units. Their absolute forecast errors were 5 and 3 units respectively. What are MAPE and WMAPE, using total absolute error divided by total actual volume for WMAPE?",
    choices:["MAPE 12%, WMAPE 8%.","MAPE 8%, WMAPE 12%.","Both are 12%."],
    answer:0,
    why:"The individual percentage errors are 20% and 4%. The equally weighted MAPE is their average, 12%. The pooled WMAPE is 8/100, or 8%.",
    choiceFeedback:["","These are the right two numbers in the reverse order.","The larger depot gets three times the weight in WMAPE and has the smaller error percentage."],
    repair:"What happens to WMAPE if the higher-volume depot grows and both percentage errors stay fixed?",
    repairAnswer:"It moves toward 4%. MAPE stays 12% as long as both depots keep the same error percentages."
  },
  {
    id:"eta-direction-and-large-errors",topic:"forecast",skill:"Read the direction of quantile loss and the slope of Huber loss",
    prompt:"An ETA is 5 minutes below the actual duration. Separately, compare absolute errors of 5 and 6 minutes under standard Huber loss with δ = 2. What are the P90 pinball loss for the underestimate and the increase in Huber loss from 5 to 6?",
    choices:["0.5 and 2.","4.5 and 2.","4.5 and 11."],
    answer:1,
    why:"P90 puts weight 0.9 on underestimation, so the first loss is 0.9×5 = 4.5. Both errors are beyond the Huber cutoff. One extra minute adds δ×1 = 2 to the loss.",
    choiceFeedback:["A 5-minute overestimate would get weight 0.1. This forecast is below the actual duration.","","The difference between the squares is 11. The large-error region of Huber has slope δ."],
    repair:"What pinball loss would a 5-minute overestimate get at P90?",
    repairAnswer:"0.5, from (1 − 0.9)×5."
  },
  {
    id:"negative-example-perceptron",topic:"perceptron",skill:"Track which way a perceptron update moves a score",
    prompt:"A perceptron uses labels ±1 and step size 1, with a bias. A negative example x = (2, 1) currently scores +4. What score does this same example get immediately after one update?",
    choices:["−1.","+10.","−2."],
    answer:2,
    why:"Subtract x from the weight vector and 1 from the bias. On the same example the weight update subtracts x·x = 5, and the bias subtracts 1 more. The score moves from 4 to −2.",
    choiceFeedback:["This accounts for the weight update. The bias also changes.","A negative example with a positive score needs a change that moves the score downward.",""],
    repair:"If the original score had already been −2, would ordinary perceptron training update on that negative example?",
    repairAnswer:"No. The sign already agrees with the negative label."
  },
  {
    id:"logit-below-midpoint",topic:"logits",skill:"Convert a probability to odds and read the sign",
    prompt:"A logistic model gives a positive probability of 0.4. What are the positive odds and the logit?",
    choices:["Odds 2/3 and logit ln(2/3), which is negative.","Odds 2/5 and logit ln(2/5).","Odds 3/2 and logit ln(3/2), which is positive."],
    answer:0,
    why:"Positive odds divide p by 1 − p, giving 0.4/0.6 = 2/3. Log odds are negative when the positive probability is below one half.",
    choiceFeedback:["","2/5 is the probability. Odds compare positives to negatives.","Those are the negative-class odds. The positive-class ratio runs the other way."],
    repair:"Which is larger, the sigmoid’s slope when p = 0.4 or when p = 0.5?",
    repairAnswer:"The slope at p = 0.5 is larger. The slopes p(1 − p) are 0.24 and 0.25."
  },
  {
    id:"correct-class-different-log-loss",topic:"logistic",skill:"Explain why logistic training still learns from a correctly classified example",
    prompt:"An Iris flower is truly virginica. Its fitted probability goes from 0.55 to 0.90 while the class cutoff stays 0.5. How do its classification result and binary log loss change?",
    choices:["The predicted class switches, while the loss stays the same.","Its predicted class stays virginica and its log loss falls.","Its predicted class stays virginica and its log loss stays the same."],
    answer:1,
    why:"Both probabilities clear the cutoff. For the observed positive class the row’s loss is −ln(p), which falls as p rises. Logistic fitting uses this loss, so both predictions can be correct while carrying different training signals.",
    choiceFeedback:["Both scores already put the flower above 0.5.","","Accuracy on this row stays the same. Log loss also measures the probability given to its true class."],
    repair:"If the flower were actually versicolor, would raising its virginica probability from 0.55 to 0.90 raise or lower the loss?",
    repairAnswer:"It raises the loss. The probability assigned to the true class falls from 0.45 to 0.10."
  },
  {
    id:"two-row-logistic-gradient",topic:"logistic",skill:"Compute one batch gradient step on weights and bias",
    prompt:"A one-feature logistic model starts at w = 0 and b = 0. Its two training rows are (x = 1, y = 0) and (x = 3, y = 1). Take one gradient-descent step on mean binary log loss with learning rate 0.4 and no penalty. What are the new w and b?",
    choices:["w = −0.2, b = 0.","w = 0.4, b = 0.2.","w = 0.2, b = 0."],
    answer:2,
    why:"Both initial probabilities are 0.5. The row errors p − y are +0.5 and −0.5. They average to zero for the bias. The weight contributions are 0.5×1 and −0.5×3, whose mean is −0.5. Subtract 0.4×(−0.5) from the weight.",
    choiceFeedback:["This follows the weight gradient uphill. Gradient descent subtracts it.","The objective averages the weight contributions, and the two bias contributions cancel.",""],
    repair:"If both rows had x = 3, what would the first update be?",
    repairAnswer:"Both parameters would stay at zero. The two equal and opposite contributions cancel for the bias and weight."
  },
  {
    id:"iris-coefficient-odds",topic:"logistic",skill:"Interpret a feature coefficient while holding the other feature fixed",
    prompt:"In a fitted Iris model, one extra centimetre of petal length adds ln(3) to the virginica logit when petal width is held fixed. At the starting measurements p = 0.25. What probability does the model give after the change?",
    choices:["0.50, because the odds rise from 1/3 to 1.","0.75, because the probability triples.","0.25, because petal width stays fixed."],
    answer:0,
    why:"One extra centimetre triples the odds. Starting from probability 0.25 gives odds 1/3. The new odds are 1, so the new probability is 1/(1 + 1) = 0.50.",
    choiceFeedback:["","The coefficient acts on log odds. It does not multiply probability.","Petal length changed, and the fitted model gives length a positive coefficient. That changes the probability even with width held fixed."],
    repair:"What would happen to the odds if petal length increased by two centimetres at fixed width?",
    repairAnswer:"They would be multiplied by 3² = 9. Starting from odds 1/3 gives odds 3, or probability 0.75."
  },
  {
    id:"logistic-parallel-boundaries",topic:"logistic",skill:"Derive the boundary when the probability cutoff changes",
    prompt:"An Iris model has logit z = 2x₁ − x₂ − 1 in standardized feature units. The fitted parameters stay fixed. What happens to its decision boundary when the positive cutoff goes from 0.5 to 0.75?",
    choices:["The new boundary stays z = 0 because the model was already fitted.","The boundary moves from z = 0 to z = ln(3), along a parallel line. The point probabilities are unchanged.","The new boundary is z = 0.75, and every flower’s fitted probability increases."],
    answer:1,
    why:"A probability of 0.75 gives odds 3 and logit ln(3). The boundary moves from 2x₁ − x₂ = 1 to 2x₁ − x₂ = 1 + ln(3). Their slopes match. The same fitted parameters still assign each flower the same probability.",
    choiceFeedback:["A fixed model can use a different decision cutoff. Only p = 0.5 corresponds to z = 0.","","A probability is on a different scale from the logit. Changing the cutoff does not refit the model."],
    repair:"A flower has z = 0.8. How is it classified under each cutoff?",
    repairAnswer:"Positive under 0.5 because its logit is above zero. Negative under 0.75 because 0.8 is below ln(3), about 1.10."
  },
  {
    id:"xor-coordinate-product",topic:"logistic",skill:"Choose a feature that changes what a linear score can express",
    prompt:"The four points with coordinates ±1 follow XOR. The label is positive exactly when the coordinates have opposite signs. Which change allows logistic regression to separate them?",
    choices:["Train longer on the two original coordinates.","Pick a higher probability cutoff for the same two features.","Add x₁x₂ as a feature, then fit the expanded model."],
    answer:2,
    why:"The two diagonals have the same midpoint, so one line cannot put the two classes on opposite sides. The product is −1 for both positives and +1 for both negatives. The linear score −x₁x₂ separates them when the product is a feature.",
    choiceFeedback:["More iterations can search for a better fit only within the set of boundaries the original features allow.","A different cutoff shifts a linear boundary. Any line still faces the same arrangement of labels.",""],
    repair:"If you switch which diagonal is positive, what sign should the product’s coefficient have?",
    repairAnswer:"Positive. The now-positive points have product +1, so a positive coefficient gives them the higher score."
  }
];

const alternatives = [
  {
    replaces:"degree-on-held-out-trips",id:"local-versus-smooth",topic:"fit",skill:"Use evidence to distinguish smoothing from underfitting",
    prompt:"Increasing k from 1 to 9 in a nearest-neighbor classifier raises training error from 0% to 8% and lowers validation error from 21% to 13%. What does this support?",
    choices:["Use k = 1 because training error is the clearest measure of generalization.","Use k = 9 among these two settings. Its held-out predictions are better.","Keep increasing k. Each increase must improve validation error."],
    answer:1,why:"Averaging more neighbors can reduce sensitivity to noise. Here the change helped on held-out cases. Very large neighborhoods can erase useful differences.",
    choiceFeedback:["Zero training error can come from memorizing labels.","","The comparison only measures these two choices."],
    repair:"How would you compare k = 5 and k = 15?",repairAnswer:"Use the same validation splits for both so the comparison uses the same held-out examples."
  },
  {
    replaces:"scaler-and-final-test",id:"fold-outlier-scaling",topic:"cv",skill:"Apply scaling to an unseen outlier",
    prompt:"A training fold has a maximum trip distance of 12 km. To scale distance, divide by that maximum. The validation fold contains a trip of 18 km. What value should that trip receive?",
    choices:["1.0, after refitting the scale using the validation maximum.","1.5, applying the training-fold scale.","1.0, because scaled validation values must stay within the training range."],
    answer:1,why:"The scale is fixed during the fit. An unseen value can exceed the training maximum, and 18/12 = 1.5.",
    choiceFeedback:["Refitting makes the validation fold influence preprocessing.","","Clipping would be an additional model rule. The stated rule just divides by 12."],
    repair:"If the final model is later fitted on all development data, where does its scaler come from?",repairAnswer:"Fit it on all development data then. Keep the final test set out of the fit."
  },
  {
    replaces:"cutoff-with-real-cost",id:"same-auc-different-actions",topic:"metrics",skill:"Separate a rank measure from the consequences of one cutoff",
    prompt:"Two teams use the same scores on the same trips. One team raises the cutoff. Which statement holds?",
    choices:["The ROC AUC stays the same. Recall at the new cutoff can fall.","The ROC AUC rises whenever the higher cutoff makes fewer false alarms.","Recall must rise because the higher cutoff selects more confident cases."],
    answer:0,why:"The ranking stays fixed. Raising the cutoff can remove predicted positives, including actual late trips.",
    choiceFeedback:["","AUC uses the ranking across cutoffs. One operating point does not alter it.","A stricter cutoff can remove true positives, so recall can fall."],
    repair:"Which count must stay fixed in the denominator of recall?",repairAnswer:"The total number of actual positives in the evaluation set."
  },
  {
    replaces:"volume-weighted-depot-errors",id:"eta-volume-mix",topic:"forecast",skill:"Predict how a change in volume affects a weighted error rate",
    prompt:"A small depot has a 24% error rate and a large depot has a 6% error rate. Both rates stay fixed, but the small depot gains share of total volume. What happens to the two metrics?",
    choices:["MAPE stays 15% and WMAPE moves toward 6%.","Both move toward 24%.","MAPE stays 15% and WMAPE moves toward 24%."],
    answer:2,why:"MAPE averages the two unchanged rates equally. WMAPE gives the small depot’s 24% more weight when its volume share grows.",
    choiceFeedback:["The 24% rate gained weight.","Only the volume-weighted average responds to this change.",""],
    repair:"What is WMAPE when the small depot supplies one third of the volume?",repairAnswer:"12%, from (1/3)×24% + (2/3)×6%."
  },
  {
    replaces:"negative-example-perceptron",id:"positive-example-perceptron",topic:"perceptron",skill:"Compute the same-point change for a missed positive",
    prompt:"A positive example x = (1, −2) has raw score −8 under a perceptron. Its label is +1 and step size is 1. Updating both weights and bias, what is its next score?",
    choices:["−2.","−3.","+8."],
    answer:0,why:"The weight update adds x, increasing this score by x·x = 5. The bias adds 1 more. The resulting score is −2.",
    choiceFeedback:["","This leaves out the bias increase.","One update improves the score without necessarily flipping its sign."],
    repair:"What happens if the next training row is this example again?",repairAnswer:"Since −2 still has the wrong sign, one more update increases it by 6 to +4."
  },
  {
    replaces:"logit-below-midpoint",id:"odds-first-sigmoid",topic:"logits",skill:"Turn odds into a probability and interpret sigmoid’s slope",
    prompt:"A model reports positive odds of 4 to 1. What is the probability, and how does the sigmoid slope there compare with its slope at logit zero?",
    choices:["0.80, with a smaller slope.","0.80, with a larger slope.","0.20, with a smaller slope."],
    answer:0,why:"Odds of 4 to 1 give four positive parts out of five, or 0.80. The slope p(1 − p) is 0.16, below the midpoint slope of 0.25.",
    choiceFeedback:["","The derivative is largest at p = 0.5.","0.20 is the other class’s probability."],
    repair:"What logit gives these positive odds?",repairAnswer:"ln(4). Exponentiating a logit gives its positive odds."
  }
];

export function reviewQuestions(prior) {
  if (!Number.isFinite(Date.parse(prior?.completedAt)) || !prior.answers || !prior.unsure) return core;
  const previous = previousQuestions(prior.questionIds);
  if (!previous) return core;

  const focus = alternatives.map(alternative => {
    const answered = previous.filter(q => q.topic === alternative.topic &&
      Number.isInteger(prior.answers[q.id]) && q.choices[prior.answers[q.id]]);
    const weight = answered.reduce((sum,q) =>
      sum + (prior.answers[q.id] === q.answer ? Number(Boolean(prior.unsure[q.id])) : 2), 0);
    return {alternative, priority:answered.length ? weight / answered.length : 0};
  }).sort((a,b) => b.priority - a.priority)[0];

  if (!focus.priority) return core;
  return core.map(q => q.id === focus.alternative.replaces ? focus.alternative : q);
}

export function fromSavedIds(ids) {
  if (!Array.isArray(ids) || ids.length !== core.length) return null;
  const selected = ids.map((id,i) => id === core[i].id ? core[i] :
    alternatives.find(q => q.id === id && q.replaces === core[i].id));
  return selected.every(Boolean) && selected.filter((q,i) => q !== core[i]).length <= 1 ? selected : null;
}
