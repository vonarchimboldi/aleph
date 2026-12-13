import {fromSavedIds as previousQuestions} from "./days-1-5-bank.mjs";

export const topics = {
  fit:"Overfitting and underfitting", cv:"Cross-validation", metrics:"Classification metrics and thresholds",
  forecast:"Regression and forecasting metrics", perceptron:"The perceptron", logits:"Sigmoid, odds and logits"
};

export const core = [
  {
    id:"generalization-trip-models",topic:"fit",skill:"Use fresh trips to pick a model",
    prompt:"Three models predict trip duration. Their training and validation MAEs, in minutes, are A: 10 and 11, B: 4 and 5, C: 1 and 9. Which reading best explains the results?",
    choices:["A has the smallest gap, so choose A.", "B has the best validation error. A may underfit, and C shows signs of overfitting.", "C has the best training error, so choose C."],
    answer:1,
    why:"B makes the smallest average error on the validation trips. A struggles even on training trips. C fits the training trips very well and does much worse on trips it did not train on.",
    choiceFeedback:["A small gap only says the two errors are close. They can both be high.","","Training error tells you how well C fit data it already saw. It does not estimate C’s error on new trips."],
    repair:"If B’s validation MAE rose from 5 to 12, which model would you pick using these validation results?",
    repairAnswer:"C, with validation MAE 9. Its large gap would still be worth investigating, but its measured validation error would be the smallest."
  },
  {
    id:"validation-how-many-fits",topic:"cv",skill:"Count fits and held-out predictions",
    prompt:"You have 40 development trips. A single holdout trains on 32 and scores 8. For one fixed model setting, what happens with five-fold cross-validation and leave-one-out?",
    choices:["Five-fold fits once on 40 trips. Leave-one-out fits once on 39.", "Five-fold trains on 8 trips at a time. Leave-one-out trains on 1 at a time.", "Five-fold makes 5 fits on 32 trips. Leave-one-out makes 40 fits on 39. Both give each trip one held-out prediction."],
    answer:2,
    why:"Every five-fold fit holds out a different group of 8. Every leave-one-out fit holds out one trip. The prediction for any held-out trip comes from a model that did not train on it.",
    choiceFeedback:["Each new held-out group requires a fresh fit. Reusing one fit on all rows would score data already seen during training.","The group of 8, or the single trip, is the validation group. All the other rows train the model.",""],
    repair:"Repeat the counts for 50 trips. How many times is each trip used for validation in each method?",
    repairAnswer:"Five fits on 40 trips, or 50 fits on 49 trips, respectively. Each trip is used for validation once in either method."
  },
  {
    id:"scaler-test-order",topic:"cv",skill:"Keep the validation fold and final test clean",
    prompt:"You standardize distance and pair cross-validation with a separate final test set. Which order gives a meaningful estimate for the selected pipeline?",
    choices:["Fit the scaler on each training fold. Pick the setting using validation folds, refit on all development data, then use the test set once.", "Fit the scaler on all development trips before making the folds. Choose using validation folds and test once.", "Fit the scaler inside each fold, then try all model settings on the test set and report the best test score."],
    answer:0,
    why:"Preprocessing is part of the fit. Its mean and scale can depend only on training rows for each split. The final test is reserved for the pipeline you already chose.",
    choiceFeedback:["","A validation outlier can change the scaler even if you never use its label. The validation rows still influenced the fit.","Trying settings on the test set makes the choice depend on test outcomes. The best test score is then selected, not a fresh evaluation."],
    repair:"Name the first step that is allowed to use the final test rows.",
    repairAnswer:"Applying the already fitted pipeline to obtain the final test predictions. The test rows do not fit the scaler or choose the setting."
  },
  {
    id:"late-trip-counts",topic:"metrics",skill:"Tell precision from recall and identify false alarms",
    prompt:"Out of 100 trips, 20 actually arrive late. An alert catches 12 of those and also flags 8 on-time trips. What are precision and recall for the late class?",
    choices:["Precision 60%, recall 60%.", "Precision 12%, recall 60%.", "Precision 60%, recall 90%."],
    answer:0,
    why:"Precision asks how many of the 20 alerts were right. Recall asks how many of the 20 late trips were caught. Here both are 12/20. The 8 flagged on-time trips are false positives and the 8 missed late trips are false negatives.",
    choiceFeedback:["","Precision uses the number of alerts. Dividing by all 100 trips gives the share of trips that were both late and flagged.","Recall uses the actual late trips, not the actual on-time trips. 90% is the true-negative rate, 72/80."],
    repair:"Compute accuracy for this alert and for a rule that never flags a trip.",
    repairAnswer:"This alert is 84% accurate, and the never-alert rule is 80% accurate. The never-alert rule has zero recall for late trips."
  },
  {
    id:"threshold-operating-budget",topic:"metrics",skill:"Pick the threshold using error costs",
    prompt:"On the same validation set, a loose threshold misses 2 late trips and raises 14 false alarms. A stricter threshold misses 5 and raises 5 false alarms. A missed late trip costs 4 units and a false alarm costs 1. Which threshold wins?",
    choices:["Stricter, because 5 false alarms cost less than 14.", "They tie because the model has the same ROC AUC at both thresholds.", "Loose. Its cost is 22, compared with 25 for the stricter threshold."],
    answer:2,
    why:"Loose costs 2×4 + 14 = 22. Stricter costs 5×4 + 5 = 25. ROC AUC summarizes ranking across thresholds. Error costs tell you which operating point is better for this decision.",
    choiceFeedback:["Counting false alarms alone drops the cost of the extra missed late trips.","Changing the chosen operating point leaves ROC AUC unchanged for the same scored data. It changes the number of each kind of error.",""],
    repair:"At what cost per missed late trip would these thresholds tie?",
    repairAnswer:"3 units. Set 2c + 14 = 5c + 5 and solve 3c = 9."
  },
  {
    id:"f1-versus-precision",topic:"metrics",skill:"Check whether a precision gain actually improves F1",
    prompt:"There are 24 late trips. The loose rule has TP = 18 and FP = 18. The strict rule has TP = 11 and FP = 4. What happens when you tighten the threshold?",
    choices:["Precision and F1 both rise.", "Precision rises, recall falls, and F1 falls.", "Recall rises because the stricter rule makes fewer false alarms."],
    answer:1,
    why:"Precision goes from 18/36 to 11/15. Recall goes from 18/24 to 11/24. F1 goes from 36/(36 + 18 + 6) = 0.60 to 22/(22 + 4 + 13) ≈ 0.56.",
    choiceFeedback:["F1 uses both precision and recall. The loss in recall is large enough to make F1 fall.","","Fewer false alarms can improve precision. Recall depends on actual positives caught, which falls from 18 to 11."],
    repair:"Name the count that belongs in the recall denominator in both cases.",
    repairAnswer:"24, the total number of actual late trips. It does not depend on the alert threshold."
  },
  {
    id:"squared-and-absolute-eta",topic:"forecast",skill:"Separate absolute error, squared error and units",
    prompt:"Four absolute ETA errors are A: 0, 0, 0, 6 minutes and B: 2, 2, 2, 2 minutes. Which model wins on MAE and RMSE?",
    choices:["A wins on MAE. B wins on RMSE.", "A wins on both because it gets three trips exactly right.", "B wins on MSE. A wins on RMSE once we return to minutes."],
    answer:0,
    why:"A has MAE 1.5 and RMSE 3 minutes. B has both MAE and RMSE equal to 2 minutes. Squaring penalizes the 6-minute miss more. The square root returns the units to minutes and preserves the MSE ranking.",
    choiceFeedback:["","Counting exact matches ignores the size of the large miss. RMSE penalizes that miss enough to prefer B.","The square root is increasing, so MSE and RMSE always order these models the same way."],
    repair:"Keeping the first three errors at zero, how large would A’s last error have to be to tie B on RMSE?",
    repairAnswer:"4 minutes. A’s RMSE is the last absolute error divided by 2."
  },
  {
    id:"store-weights-and-zero",topic:"forecast",skill:"Choose the denominator in MAPE and WMAPE",
    prompt:"Two depots have actual demand 20 and 80 units. Their forecasts miss by 4 units each. What are ordinary MAPE and WMAPE, where WMAPE divides total absolute error by total actual demand?",
    choices:["Both are 8%.", "MAPE 8%, WMAPE 12.5%.", "MAPE 12.5%, WMAPE 8%."],
    answer:2,
    why:"The two depot errors are 4/20 = 20% and 4/80 = 5%. MAPE averages them equally. WMAPE pools the errors and actuals, giving 8/100. The large depot gets more influence in WMAPE.",
    choiceFeedback:["Pooling first gives WMAPE. Ordinary MAPE gives each depot’s percentage equal weight.","This swaps the average of percentages with the ratio of totals.",""],
    repair:"A third depot has 0 actual units and a forecast of 2. What happens to each metric?",
    repairAnswer:"Ordinary MAPE is undefined with the zero actual. WMAPE rises to 10/100 = 10% because the extra error raises the numerator."
  },
  {
    id:"eta-quantile-asymmetry",topic:"forecast",skill:"Tell which direction gets the higher quantile-loss penalty",
    prompt:"A trip takes 30 minutes. For a P80 ETA, compare quoting 25 minutes with quoting 35 minutes. What are the two pinball losses in that order?",
    choices:["1 and 4.", "4 and 1.", "5 and 5."],
    answer:1,
    why:"A quote of 25 underestimates by 5 and costs 0.8×5 = 4. A quote of 35 overestimates by 5 and costs 0.2×5 = 1.",
    choiceFeedback:["A high ETA quantile charges more for underestimating the trip. The two weights are reversed here.","","Equal absolute errors are equally costly under MAE. Quantile loss weights their directions differently."],
    repair:"What loss would the same two quotes get at P50 under pinball loss?",
    repairAnswer:"2.5 each. Both directions have weight 0.5."
  },
  {
    id:"eta-huber-one-more-minute",topic:"forecast",skill:"Interpret Huber loss for large misses",
    prompt:"An ETA loss uses standard Huber loss with δ = 2 minutes. An underestimate gets triple weight. An underestimate increases from 7 to 8 minutes. By how much does the weighted loss increase?",
    choices:["0, because Huber ignores errors beyond δ.", "45, because the larger miss is squared.", "6, because the large-error slope is 2 before weighting."],
    answer:2,
    why:"Both errors are in the linear part of Huber loss. One extra minute adds 2 units before weighting, or 3×2 = 6.",
    choiceFeedback:["The slope becomes constant after δ, so additional error still adds loss.","The quadratic part stops at δ. For these errors use the linear slope." ,""],
    repair:"How much would the weighted loss increase from 7 to 8 minutes on the overestimate side with weight 1?",
    repairAnswer:"2 units. The Huber slope is still 2 and the direction weight is 1."
  },
  {
    id:"perceptron-negative-step",topic:"perceptron",skill:"Use the signed score and update the bias",
    prompt:"A perceptron uses labels ±1 and step size 1. Start at w = (1, −1), b = 1. The next reading is x = (2, 1), y = −1. What does one update do?",
    choices:["The current score is positive, so keep the parameters.", "The signed score is −2. Update to w = (−1, −2), b = 0.", "The signed score is −2. Update to w = (3, 0), b = 2."],
    answer:1,
    why:"The raw score is 1×2 − 1×1 + 1 = 2. The true label is −1, so the signed score is −2. Add yx to w and y to b. That subtracts (2,1) from w and 1 from b.",
    choiceFeedback:["A positive score predicts the positive label. The true label here is negative.","","On a negative example the update adds yx, which is −x. Adding x moves the score in the wrong direction."],
    repair:"What score does the updated model give the same x?",
    repairAnswer:"−4, from (−1)×2 + (−2)×1 + 0. This example is now on the negative side."
  },
  {
    id:"sigmoid-anchors-and-slope",topic:"logits",skill:"Know the sigmoid’s anchors and where it changes fastest",
    prompt:"Two late-trip logits are z = 0 and z = 1. The logistic model applies the sigmoid. Which statement is true?",
    choices:["The probabilities are 0.5 and about 0.73. The sigmoid is steeper at z = 0.", "The probabilities are 0 and 1. The sigmoid is steeper at z = 1.", "The probabilities are 0.5 and about 0.73. The sigmoid has the same slope at both logits."],
    answer:0,
    why:"σ(0) = 0.5 and σ(1) ≈ 0.73. The slope is p(1−p). It is 0.25 at the midpoint and about 0.20 at z = 1.",
    choiceFeedback:["","The raw score may be any real number. A finite score goes through the sigmoid and yields a probability strictly between 0 and 1.","A one-unit score change does not give the same probability change everywhere. The sigmoid flattens toward both ends."],
    repair:"Without a calculator, is σ(−1) above or below 0.5, and is its slope larger or smaller than the slope at 0?",
    repairAnswer:"Below 0.5 and smaller. The slope at −1 equals the slope at +1 by symmetry."
  },
  {
    id:"probability-odds-logit",topic:"logits",skill:"Move between probability, odds and log odds",
    prompt:"A logistic model gives a late-trip probability of 0.20. What are the positive odds and the logit?",
    choices:["Odds 0.20 and logit ln(0.20).", "Odds 4 and logit ln(4).", "Odds 1/4 and logit ln(1/4)."],
    answer:2,
    why:"Positive odds are p/(1−p) = 0.20/0.80 = 1/4. The logit is the natural log of those odds. The negative logit says a late trip is less likely than an on-time trip.",
    choiceFeedback:["Positive odds compare positive to negative, not positive to all trips.","4 is the reverse ratio, the on-time odds. Reversing odds also flips the sign of the logit.",""],
    repair:"Starting from the logit ln(3), recover the odds and probability.",
    repairAnswer:"Exponentiating gives odds 3 to 1. The probability is 3/(1+3) = 0.75."
  },
  {
    id:"logistic-coefficient-and-threshold",topic:"logits",skill:"Read a coefficient on the odds scale",
    prompt:"With other inputs held fixed, one extra unit of congestion adds ln(2) to the logit. The original late-trip probability is 1/3. What happens after the increase?",
    choices:["The late-trip probability doubles to 2/3.", "The odds double from 1/2 to 1, so the probability becomes 1/2.", "The probability increases by ln(2)."],
    answer:1,
    why:"Adding ln(2) to log odds multiplies the odds by 2. Starting at p = 1/3 gives odds 1/2. The new even odds of 1 give p = 1/(1+1) = 1/2.",
    choiceFeedback:["The coefficient multiplies the odds. Probabilities change through the sigmoid, so they do not generally double.","","The quantity ln(2) is added on the log-odds scale. Directly adding it to a probability could even take the result above 1."],
    repair:"If the alert requires p ≥ 0.75, what cutoff gives the same decisions on the logit scale?",
    repairAnswer:"z ≥ ln(3), because p = 0.75 corresponds to odds 3, and sigmoid preserves order."
  },
  {
    id:"same-sign-different-updates",topic:"logits",skill:"Compare the perceptron’s update with a logistic training step",
    prompt:"A positive trip has logit ln(3), so its logistic probability is 0.75. Both models use the same raw score sign for classification. Only the bias can change. Standard logistic training with step size 1 adds y−p to the bias using y = 1. What happens?",
    choices:["Neither changes the bias, because both predicted the right class.", "Both raise the bias by 0.25.", "The perceptron leaves the bias unchanged. Logistic training raises it by 0.25."],
    answer:2,
    why:"The perceptron already has the right sign and makes no update. Logistic log loss still distinguishes 0.75 from probability 1 on a positive example. Its update is 1−0.75 = 0.25.",
    choiceFeedback:["A correct class prediction does not end the logistic training signal. Log loss still depends on how much probability the model gave the true class.","The 0.25 update comes from logistic log loss. The perceptron only checks whether the score is on the right side.",""],
    repair:"If the same score belonged to a negative trip, in which direction would the logistic bias move?",
    repairAnswer:"Down. Now y = 0, so the update is 0−0.75 = −0.75."
  }
];

const alternatives = {
  fit:{
    replaces:"generalization-trip-models",id:"overfit-neighbors",topic:"fit",skill:"Check whether smoothing improves generalization",
    prompt:"A 1-nearest-neighbor model exactly matches noisy training labels. A 7-nearest-neighbor model does slightly worse on training. Which evidence supports choosing the second model?",
    choices:["It has lower error on the same fresh validation trips.", "It has higher training error, which always proves it generalizes better.", "It averages more points, so it must always be the better model."],
    answer:0,why:"The change is useful if it reduces errors on examples excluded from the fit. Some averaging can reduce noise. Too much can erase genuine local patterns.",
    choiceFeedback:["","Higher training error alone can be a symptom of underfitting. Check the errors on unseen data.","The best amount of smoothing depends on the data. Larger neighborhoods can wash out useful differences."],
    repair:"If the larger neighborhood did worse on validation too, what would you try next?",
    repairAnswer:"Compare a few intermediate k values under the same validation procedure. The two results alone do not determine which intermediate value will win."
  },
  cv:{
    replaces:"scaler-test-order",id:"validation-normalizer",topic:"cv",skill:"Recognize why preprocessing without labels can still leak",
    prompt:"One fold’s validation set contains the longest trip. You scale trip distance by the maximum over all development trips before cross-validation. Which change corrects the validation procedure?",
    choices:["Keep the global maximum because it does not use the label.", "For each fold, use the maximum from its training trips and apply that same scale to its validation trips.", "Recompute the maximum on validation trips before every validation prediction."],
    answer:1,why:"The validation outlier currently changes the inputs used for fitting. In a clean fold, estimate preprocessing on the fold’s training data and apply it unchanged.",
    choiceFeedback:["The validation examples can leak information even if no labels are used.","","That makes the validation procedure learn a preprocessing parameter from examples it is supposed to treat as new."],
    repair:"Training-fold maximum is 10 km and a validation trip is 15 km. What scaled value should it receive?",
    repairAnswer:"1.5. A value outside the training scale is legitimate. Do not refit or clip unless clipping was part of the already specified pipeline."
  },
  metrics:{
    replaces:"threshold-operating-budget",id:"choose-at-fpr-budget",topic:"metrics",skill:"Choose an operating point within a false-positive budget",
    prompt:"Model A has ROC AUC 0.92 and reaches recall 0.50 at its best cutoff within a 5% false-positive-rate budget. Model B has AUC 0.86 and reaches recall 0.62 within that same budget. The goal is to catch as many late trips as possible while respecting the budget. Which do you pick?",
    choices:["A, since larger AUC guarantees greater recall at every budget.", "Either model, since the allowed false-positive rate is the same.", "B, since it catches a larger share of late trips within the allowed budget."],
    answer:2,why:"Both satisfy the constraint, and B has greater recall where the team will operate. AUC averages ranking performance across the curve.",
    choiceFeedback:["ROC curves can cross. A larger area gives no guarantee at the budget you care about.","The same allowed false-positive rate does not imply the same recall.",""],
    repair:"Which population is in the denominator of the false-positive rate?",
    repairAnswer:"Actual negatives. Here it is all on-time trips."
  },
  forecast:{
    replaces:"store-weights-and-zero",id:"depot-mix-transfer",topic:"forecast",skill:"Predict what a changed volume mix does to WMAPE",
    prompt:"A quiet depot always has 20% absolute percentage error and a busy depot always has 5%. Only the busy depot’s volume increases, and both percentage errors stay fixed. How do MAPE and WMAPE move?",
    choices:["MAPE stays at 12.5%. WMAPE moves toward 5%.", "Both percentages move toward 5%.", "MAPE stays at 12.5%. WMAPE moves toward 20%."],
    answer:0,why:"MAPE still averages the same two percentages. WMAPE gives each percentage a weight proportional to actual volume, so the larger share goes to the 5% error.",
    choiceFeedback:["","MAPE gives each depot one vote regardless of actual volume.","The depot that gained weight has the lower error, so the volume-weighted average must move down."],
    repair:"If the busy depot has three times the quiet depot’s volume, what is WMAPE?",
    repairAnswer:"(1/4)×20% + (3/4)×5% = 8.75%."
  },
  perceptron:{
    replaces:"perceptron-negative-step",id:"perceptron-update-movement",topic:"perceptron",skill:"Predict how the same example’s score changes after an update",
    prompt:"A negative example x = (1, 2) currently scores +8 under a perceptron. One update has step size 1 and includes the bias. What is the example’s new raw score?",
    choices:["3, because the weights change by −x and the bias stays fixed.", "−8, because an update always flips the sign.", "2, after a decrease of 5 from the weights and 1 from the bias."],
    answer:2,why:"On a negative example subtract x from w and 1 from b. The weight change subtracts x·x = 1²+2² = 5 from this same score. The bias subtracts 1 more, giving 2.",
    choiceFeedback:["You accounted for the weights. The bias update subtracts one more from the score.","Updates move the score in the desired direction. A single move can be too small to change the predicted class.",""],
    repair:"Would a second identical update classify this trip correctly?",
    repairAnswer:"Yes. The score is still positive at 2, so another update subtracts 6 and leaves a score of −4."
  }
};

export function reviewQuestions(prior) {
  if (!Number.isFinite(Date.parse(prior?.completedAt))) return core;
  const previous=previousQuestions(prior.questionIds);
  if (!previous||!prior.answers||!prior.unsure) return core;
  const results=new Map();
  for (const question of previous) {
    const answer=prior.answers[question.id];
    if (!alternatives[question.topic] || !Number.isInteger(answer) || !question.choices[answer]) continue;
    const result=results.get(question.topic)??{weight:0,count:0};
    result.weight+=answer!==question.answer?2:Number(Boolean(prior.unsure[question.id]));
    result.count++;
    results.set(question.topic,result);
  }
  const focus=[...results].sort(([,a],[,b])=>b.weight/b.count-a.weight/a.count)[0];
  if(!focus?.[1].weight) return core;
  const replacement=alternatives[focus[0]];
  return core.map(item=>item.id===replacement.replaces?replacement:item);
}

export function fromSavedIds(ids) {
  if (!Array.isArray(ids)||ids.length!==core.length) return null;
  const variants=Object.values(alternatives);
  const selected=ids.map((id,i)=>id===core[i].id?core[i]:variants.find(item=>item.id===id&&item.replaces===core[i].id));
  return selected.every(Boolean)&&selected.filter((item,i)=>item!==core[i]).length<=1?selected:null;
}
