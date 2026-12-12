import {gradeAttempt} from "./days-1-3-bank.mjs";

export const topics = {
  fit: "Day 1 · Overfitting and underfitting",
  cv: "Day 2 · Cross-validation",
  metrics: "Day 3 · Classification metrics",
  forecast: "Day 4 · Regression and forecasting metrics"
};

export const core = [
  {
    id:"residual-shape", topic:"fit", skill:"Diagnose underfitting",
    prompt:"A straight line predicts waiting time from the size of a queue. Its errors are small for short queues and increasingly underestimate waits for long queues. The same pattern shows up on new days. What would you try first?",
    choices:[
      "Pick the most flexible model that brings training error to zero.",
      "Test a curved relationship on representative held-out days.",
      "Keep the line because seeing the pattern on new days proves the model fits."
    ],
    answer:1,
    why:"The line makes a systematic mistake on training and new days. Try a model that can express the curve, then check whether the improvement holds on unseen days.",
    repair:"Sketch the predictions and errors. Point to the part the straight line misses."
  },
  {
    id:"neighbor-noise", topic:"fit", skill:"Explain why training fit can favor a flexible model",
    prompt:"In ordinary 1-nearest-neighbor regression, each training input is distinct and is allowed to match itself. One training label was recorded incorrectly. Why might 1-NN have zero training error yet perform worse than 5-NN on new inputs?",
    choices:[
      "1-NN can copy the bad label exactly. Averaging more neighbors can reduce its influence.",
      "A larger k guarantees a smaller error on new inputs.",
      "Zero error means every training label must be correct."
    ],
    answer:0,
    why:"The nearest training point to each training input is itself. This makes it easy to reproduce errors in the labels. A larger k can smooth them out, though it can also smooth out real structure.",
    repair:"Make up five nearby labels, including one error, and calculate the 1-NN and 5-NN predictions for a nearby point."
  },
  {
    id:"fold-sizes", topic:"cv", skill:"Count fits and training rows",
    prompt:"You have 30 development rows and a separate locked test set. For one candidate, how many fits does each method make, and how many rows go into each fit?",
    choices:[
      "Leave-one-out fits once on 30 rows. Five-fold fits five times on 30 rows.",
      "Leave-one-out fits 30 times on 30 rows. Five-fold fits five times on 6 rows.",
      "Leave-one-out fits 30 times on 29 rows. Five-fold fits five times on 24 rows."
    ],
    answer:2,
    why:"Leave-one-out holds back one row at a time. Five equal folds have six rows each, so one batch of six is held out and 24 remain for each fit. The locked test set stays separate.",
    repair:"Draw five groups and mark in each pass which groups supply training rows."
  },
  {
    id:"different-split", topic:"cv", skill:"Reason about a single holdout",
    prompt:"Model A wins on one random validation split. Model B wins on another split of the same iid development data. Why might comparing both candidates on the same five folds help?",
    choices:[
      "Each row gets a prediction from a fit that omitted it, so the comparison depends less on one unusual split.",
      "Using five folds guarantees that the winner will have lower error on all future data.",
      "Fitting both candidates once on all the rows makes all five validation errors independent."
    ],
    answer:0,
    why:"Using the same folds compares the candidates on the same held-out rows and averages over more than one validation subset. The training sets overlap, and a future result can still differ.",
    repair:"Pick an unusual row. Explain how where it lands can change the result of a single holdout."
  },
  {
    id:"outer-test", topic:"cv", skill:"Keep a final test independent",
    prompt:"Five-fold validation selects k = 7 for a nearest-neighbor model. A locked test set is still available. Which next step gives a final test estimate for the chosen model?",
    choices:[
      "Try k = 9 on the test set too. Report the better test result.",
      "Refit k = 7 on all development rows, then score the locked test set once.",
      "Fit k = 7 on the test set, then report the old validation error as its test result."
    ],
    answer:1,
    why:"All development rows can be used to fit the chosen model. The locked test set then measures a choice already made. Checking more values of k on the test set would make it part of model selection.",
    repair:"Label each dataset with its role in fitting, selecting, and final evaluation."
  },
  {
    id:"population", topic:"metrics", skill:"Match a rate to its denominator",
    prompt:"A fraud detector catches 12 of 20 fraudulent transactions and also flags 18 legitimate transactions. What are its precision and recall?",
    choices:["Precision 60%, recall 40%.","Precision 40%, recall 60%.","Precision 12%, recall 18%."],
    answer:1,
    why:"Precision asks how many of the 30 alerts were right, so it is 12/30. Recall asks how many of the 20 fraud cases were caught, so it is 12/20.",
    repair:"Draw the four confusion-matrix cells and circle the denominator for each rate."
  },
  {
    id:"accuracy-f1", topic:"metrics", skill:"Compare accuracy and F1",
    prompt:"On 100 cases with 20 actual positives, rule A catches 10 and has 0 false alarms. Rule B catches 16 and has 8 false alarms. Which rule wins on accuracy and which wins on F1?",
    choices:["A wins both.","B wins both.","A wins on accuracy. B wins on F1."],
    answer:2,
    why:"A has 10 missed cases and no false alarms, so accuracy is 90%. B has 4 misses and 8 false alarms, so accuracy is 88%. F1 = 2TP/(2TP + FP + FN), giving 20/30 for A and 32/44 for B.",
    repair:"Explain how A can make fewer total mistakes while catching far fewer positives."
  },
  {
    id:"monotonic-ranking", topic:"metrics", skill:"Separate the ROC AUC ranking from a fixed threshold",
    prompt:"You square every classifier score. All scores are between 0 and 1. What happens to ROC AUC and to the alerts you get if you keep the numerical cutoff at 0.5?",
    choices:[
      "AUC stays the same. The alerts can change.",
      "Both AUC and alerts must stay the same.",
      "AUC must drop because the individual scores shrink."
    ],
    answer:0,
    why:"Squaring is strictly increasing on [0, 1], so positive-negative comparisons and ties stay the same. But a score of 0.6 becomes 0.36 and now falls below a fixed cutoff of 0.5.",
    repair:"Name a transformed cutoff that preserves the original alerts if the convention is score at least the cutoff."
  },
  {
    id:"threshold-cost", topic:"metrics", skill:"Choose a threshold using the cost of errors",
    prompt:"Threshold A gives 2 missed positives and 14 false alarms. Threshold B gives 5 missed positives and 4 false alarms on validation. A miss costs 4 units and a false alarm costs 1. Which threshold has the lower total cost?",
    choices:["B, because it has fewer false alarms.","They tie at 22 units.","A, because 22 is less than 24."],
    answer:2,
    why:"A costs 2 × 4 + 14 = 22. B costs 5 × 4 + 4 = 24. This choice comes from the stated cost and counts on validation.",
    repair:"Find the cost of a miss at which the two thresholds tie."
  },
  {
    id:"rmse-outlier", topic:"forecast", skill:"Compare MAE, MSE and RMSE",
    prompt:"A delivery model has absolute misses of 0, 0, and 6 minutes. Another model has misses of 3, 3, and 3 minutes. Which comparison is true?",
    choices:[
      "The first wins on MAE. The second wins on MSE and RMSE.",
      "The first wins on MAE, MSE and RMSE.",
      "The second wins on MSE. The first wins on RMSE."
    ],
    answer:0,
    why:"Their MAEs are 2 and 3 minutes. Their MSEs are 12 and 9 minutes². Taking square roots preserves the MSE ranking and puts RMSE back in minutes.",
    repair:"Double just the 6-minute miss. Recompute all three metrics and compare how they move."
  },
  {
    id:"store-weight", topic:"forecast", skill:"Choose between MAPE and WMAPE",
    prompt:"Two stores sell 20 and 80 units. Model A misses by 0 and 20 units. Model B misses by 8 and 0 units. Which model is better under MAPE and under WMAPE?",
    choices:[
      "A on both metrics.",
      "A on MAPE, B on WMAPE.",
      "B on MAPE, A on WMAPE."
    ],
    answer:1,
    why:"A averages 0% and 25% for a MAPE of 12.5%. B averages 40% and 0% for 20%. WMAPE divides total units missed by 100, giving 20% for A and 8% for B.",
    repair:"Say which metric gives the two stores equal weight and which gives equal weight to each actual unit through the pooled denominator."
  },
  {
    id:"zero-actual", topic:"forecast", skill:"Handle zero actual values",
    prompt:"Actual demand is 0 and 50 units across two days. The forecasts are 5 and 45. Use ordinary MAPE and WMAPE = total absolute error / total absolute actuals. What can you report?",
    choices:["MAPE and WMAPE are both 20%.","MAPE is 10% and WMAPE is 10%.","MAPE is undefined. WMAPE is 20%."],
    answer:2,
    why:"The first day makes the per-day percentage undefined. In WMAPE, both 5-unit misses count and the pooled denominator is 50. If all actual values were zero, WMAPE would also be undefined.",
    repair:"Change the first actual to 1. Explain why its individual percentage can dominate MAPE even when the pooled rate remains moderate."
  },
  {
    id:"pinball", topic:"forecast", skill:"Compute both sides of quantile loss",
    prompt:"An actual trip takes 20 minutes. A model targeting the 80th percentile quotes 15 minutes on one trial and 25 on another. What are the two pinball losses in that order?",
    choices:["1 and 4.","4 and 1.","4 and 4."],
    answer:1,
    why:"The 15-minute ETA is 5 minutes too early so it pays 0.8 × 5 = 4. The 25-minute ETA is 5 minutes too late so it pays 0.2 × 5 = 1.",
    repair:"Repeat with the median as the target. Notice what changes about the two weights."
  },
  {
    id:"huber", topic:"forecast", skill:"Reason about the Huber tail",
    prompt:"A model uses Huber loss with δ = 2 minutes. As the absolute error grows from 4 to 5 minutes, how much does its loss increase?",
    choices:[
      "2. Each extra minute beyond δ adds δ to the loss.",
      "9. Huber uses the full difference of squares even past δ.",
      "0. Errors greater than δ all have the same loss."
    ],
    answer:0,
    why:"Beyond δ, the Huber loss is δ × (absolute error − δ/2). The loss grows linearly at slope δ, so it goes from 6 to 8 over this interval.",
    repair:"Sketch the loss for errors from 0 to 5. Mark where the curve turns into a straight line."
  },
  {
    id:"eta-asymmetry", topic:"forecast", skill:"Choose an asymmetric ETA penalty",
    prompt:"A delivery team wants to penalize overly optimistic ETAs more than equally sized pessimistic ETAs. It also wants the penalty to grow linearly for large misses. Which change meets both goals?",
    choices:[
      "Use MSE and report its square root.",
      "Use symmetric Huber and lower δ for both directions.",
      "Use Huber with a larger weight when actual time exceeds quoted time."
    ],
    answer:2,
    why:"If the trip takes longer than the quote, the ETA was optimistic. A larger weight on that side raises its cost. Huber still grows linearly beyond δ on each side. This is the reason to use an asymmetric Huber-style penalty in an ETA system.",
    repair:"Write actual minus quoted time for a trip that takes 18 minutes with a 12-minute ETA. Which side of the loss should get the higher weight?"
  }
];

const alternatives = {
  fit: {
    replaces:"neighbor-noise",
    id:"fit-transfer", topic:"fit", skill:"Check whether training improvements carry over",
    prompt:"Adding many features reduces training MAE from 7 to 2 minutes, but validation MAE rises from 8 to 11 on representative held-out trips. What does this comparison support?",
    choices:[
      "The extra features improve fit on training trips, but this check gives evidence of worse generalization.",
      "The richer model is better because it has a larger improvement in training MAE.",
      "The richer model underfits, because validation error is nonzero."
    ],
    answer:0,
    why:"The training fit improves while prediction on fresh trips gets worse. That is evidence of overfitting on this comparison.",
    repair:"Name one change you could evaluate using the same held-out trips to reduce the gap."
  },
  cv: {
    replaces:"outer-test",
    id:"scaling-transfer", topic:"cv", skill:"Keep preprocessing inside each fold",
    prompt:"You compare nearest-neighbor models with five-fold validation. One feature is standardized by a mean and standard deviation. Where should those numbers come from for a given fold?",
    choices:[
      "The validation fold, because it is where you measure the prediction error.",
      "Only the training portion for that fold. Then apply those numbers to its validation rows.",
      "All development rows, because standardization does not use the labels."
    ],
    answer:1,
    why:"The validation rows should act like unseen data. Even a transformation without labels can use information from the validation set if it is fitted on those rows.",
    repair:"Write down what you would do with a validation value far outside the training range."
  },
  metrics: {
    replaces:"threshold-cost",
    id:"budget-transfer", topic:"metrics", skill:"Choose a cutoff under a false-positive constraint",
    prompt:"A queue allows at most 4 false alarms per 100 actual negatives. Validation gives threshold A with FPR 2% and recall 52%, B with FPR 4% and recall 68%, and C with FPR 6% and recall 78%. Which cutoff catches the most positives within the limit?",
    choices:["A","C","B"],
    answer:2,
    why:"A and B both meet the limit, which includes 4%. B has the greater recall between those eligible thresholds.",
    repair:"Say what you would select if the limit were strictly below 4%."
  }
};

export function reviewQuestions(prior) {
  if (!Number.isFinite(prior?.submittedAt) || !prior.responses || !prior.unsure) return core;
  const evidence=gradeAttempt(prior.responses,prior.unsure).filter(item=>!item.skipped && (!item.correct || item.unsure));
  const rates=Object.keys(alternatives).map(topic=>({
    topic, points:evidence.filter(item=>item.topic===topic).reduce((sum,item)=>sum+(item.correct?1:2),0)
  }));
  const focus=rates.sort((a,b)=>b.points-a.points)[0];
  if (!focus.points) return core;
  const alternative=alternatives[focus.topic];
  return core.map(question=>question.id===alternative.replaces?alternative:question);
}

export function fromSavedIds(ids) {
  if (!Array.isArray(ids) || ids.length!==core.length) return null;
  const variants=Object.values(alternatives);
  const selected=ids.map((id,i)=>id===core[i].id ? core[i] : variants.find(item=>item.id===id && item.replaces===core[i].id));
  return selected.every(Boolean) && selected.filter((item,i)=>item!==core[i]).length<=1 ? selected : null;
}
