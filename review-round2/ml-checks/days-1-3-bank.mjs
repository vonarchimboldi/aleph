import {gradeQuestion} from "../../mock-prep/mock-01/scoring.mjs";

export const durationMs = 25 * 60 * 1000;
export const topics = {
  fit: "Day 1 · Overfitting and underfitting",
  cv: "Day 2 · Cross-validation",
  metrics: "Day 3 · Classification metrics"
};

export const questions = [
  {
    id: "fit-pattern", topic: "fit", skill: "Diagnose underfitting from residuals", type: "MCQ", marks: 1,
    prompt: "A bike shop predicts rentals from temperature with a straight line. On both training days and fresh days from the same season, it predicts too many rentals on cold and hot days and too few on mild days. What is the best first experiment?",
    options: [
      "Collect more days and keep the same straight-line model.",
      "Fit a curved model and compare its error on the same held-out days.",
      "Remove temperature and predict the average number of rentals.",
      "Collect fewer training days and fit the same straight line."
    ],
    key: ["B"],
    why: "The line misses the same curved pattern in both sets. Try a model that can express the pattern and check whether it improves predictions on held-out days.",
    repair: "Sketch a hump and a straight line. Mark where the line overpredicts and underpredicts."
  },
  {
    id: "fit-choose", topic: "fit", skill: "Separate fit from generalization", type: "MCQ", marks: 1,
    prompt: "Three models predict daily rentals. The validation days represent the days the shop wants to predict, and all three models use the same split. Which model would you take forward, and what does the table suggest about the 9th-degree polynomial?",
    table: {caption: "Mean absolute error in rentals. Lower is better.", headers: ["Model", "Training", "Validation"], rows: [
      ["Line", 8, 9], ["Quadratic", 4, 5], ["9th-degree polynomial", 0, 12]
    ]},
    options: [
      "The line. Its training and validation errors are closest together.",
      "The polynomial. Zero training error outweighs its validation error.",
      "The quadratic. The polynomial’s training gains did not carry over to validation.",
      "The quadratic. The polynomial is underfitting because its validation error is high."
    ],
    key: ["C"],
    why: "The quadratic has the lowest validation error. The polynomial fits the training data perfectly, yet has the highest validation error. That is evidence of overfitting on this split.",
    repair: "Compare the rankings by training error and by validation error. Explain where they disagree."
  },
  {
    id: "fit-knn", topic: "fit", skill: "Explain why training error favors 1-NN", type: "MSQ", marks: 2,
    prompt: "For ordinary k-nearest-neighbor regression with equally weighted neighbors, all training inputs are distinct. One response was recorded much too high. When scoring on the training set, each point is eligible to be its own neighbor. Which statements must be true?",
    options: [
      "1-NN reproduces every recorded training response.",
      "3-NN has lower prediction error on fresh data than 1-NN.",
      "If a fresh point’s three nearest responses are 10, 10, and 40, 3-NN predicts 20.",
      "Deleting the bad row guarantees lower error on every fresh point."
    ],
    key: ["A", "C"],
    why: "With distinct inputs, each training point is its own nearest neighbor. The mean of 10, 10, and 40 is 20. Averaging can dampen one bad response, but neither averaging nor deleting it guarantees lower error on fresh data.",
    repair: "Work out what 1-NN and 3-NN would predict next to the bad row. Check both a training input and a fresh input."
  },
  {
    id: "cv-loo", topic: "cv", skill: "Count what is held out for leave-one-out", type: "MCQ", marks: 1,
    prompt: "You have 100 observations. You first lock away 20 for a final test. On the other 80, you use leave-one-out cross-validation to score one candidate model. Which description is correct?",
    options: [
      "Fit once on 79 observations and score on the same single held-out observation each time.",
      "Fit 80 times, using 80 observations for each fit.",
      "Fit 100 times, using 99 observations for each fit.",
      "Fit 80 times, using 79 observations for each fit."
    ],
    key: ["D"],
    why: "Each of the 80 development observations takes one turn as the validation point. Each fit uses the other 79. The 20 test observations stay locked away.",
    repair: "Write out every leave-one-out training and validation set for three development points and one locked test point."
  },
  {
    id: "cv-single", topic: "cv", skill: "Compare one holdout with five-fold validation", type: "MCQ", marks: 2,
    prompt: "A single train/validation split favors the line. It happens to place almost every hot day in validation. On the same development data, shuffled five-fold cross-validation favors the quadratic. Future prediction days are an independent mix of temperatures like the development data. What is the soundest interpretation?",
    options: [
      "Five-fold validation scores each day once using a model that did not train on that day, so the comparison relies less on one unusual split.",
      "Five-fold validation always picks the candidate that will win on future data.",
      "The single split must be right because each hot day was held out together.",
      "The quadratic wins because five-fold validation trains one model once on all development data and scores it five times."
    ],
    key: ["A"],
    why: "The unusual holdout also leaves the fitted models with very few hot examples. In five-fold validation every day gets one held-out prediction and the comparison averages across folds. It can still select the worse model by chance.",
    repair: "Mark the hot days in five folds. For each fold, point to which hot days remain available for fitting."
  },
  {
    id: "cv-refit", topic: "cv", skill: "Use comparable folds and keep a final test", type: "MSQ", marks: 2,
    prompt: "You plan to compare a line, a quadratic, and 3-NN using five-fold cross-validation. A separate test set is locked away. Which steps support a fair comparison and a final evaluation of the chosen model?",
    options: [
      "Make five folds from the development set and use the same folds for every candidate.",
      "Use the test set to break ties, then report its score as an independent final result.",
      "After choosing a candidate, refit it on all development rows before scoring the test set.",
      "Choose the candidate with the best training-fold score, even if another has lower mean validation error."
    ],
    key: ["A", "C"],
    why: "Shared folds compare candidates on the same rows. Refit the selected candidate on all development rows and use the locked test for the final evaluation. Using the test to choose a candidate spends that independence.",
    repair: "Draw three boxes for fitting, selecting, and final evaluation. Label which data can flow into each box."
  },
  {
    id: "cv-pool", topic: "cv", skill: "Pool validation errors by observation", type: "NAT", marks: 2,
    prompt: "Two unequal validation folds give the results below. You want the mean absolute error across all six held-out predictions, giving every observation equal weight. What is that mean?",
    table: {caption: "Held-out absolute errors", headers: ["Fold", "Individual errors"], rows: [["1", "0, 2"], ["2", "4, 5, 6, 7"]]},
    key: [4, 4],
    why: "The errors sum to 24, and there are six predictions, giving 4. Averaging the two fold means gives 3.25 because that gives each fold equal weight despite unequal sizes.",
    repair: "Compute both averages and say what each one weights equally."
  },
  {
    id: "cv-group", topic: "cv", skill: "Match the split to deployment", type: "MCQ", marks: 2,
    prompt: "You have 20 sensor readings per machine. Readings from the same machine are similar. The deployed model will predict on machines it has never seen. Which validation split best imitates deployment?",
    options: [
      "Shuffle individual readings into five folds.",
      "Assign entire machines to folds so all readings from a machine stay together.",
      "Put four readings from every machine into every fold.",
      "Fit once on all readings and validate on the readings with typical sensor values."
    ],
    key: ["B"],
    why: "Each validation machine should be new to the fitted model, as it will be after deployment. Splitting rows could let the model learn something specific to the machine it is evaluated on.",
    repair: "Label six rows by machine. Make one split that leaks machine information and one that keeps machines separate."
  },
  {
    id: "metric-denominators", topic: "metrics", skill: "Choose the right confusion-matrix denominator", type: "MSQ", marks: 2,
    prompt: "A maintenance alert system sees 200 machines. Of 20 with a fault, it alerts on 15. Of 180 without a fault, it alerts on 45. Which statements are true?",
    options: [
      "Recall is 15/20.",
      "The false-positive rate is 45/60.",
      "Precision is 15/60.",
      "The false-negative rate is 5/20."
    ],
    key: ["A", "C", "D"],
    why: "Recall and false-negative rate divide by the 20 actual positives. Precision divides by the 60 alerts. The false-positive rate is 45/180, because its reference group is the actual negatives.",
    repair: "Draw the confusion matrix. For each rate, circle the group that goes in its denominator."
  },
  {
    id: "metric-rare", topic: "metrics", skill: "Explain misleading accuracy on rare positives", type: "MCQ", marks: 1,
    prompt: "Of 1,000 machines, 10 have faults. A classifier never sends an alert. What are its accuracy and balanced accuracy? Balanced accuracy is the mean of recall on the positive class and recall on the negative class.",
    options: ["99% and 99%", "100% and 50%", "99% and 50%", "50% and 99%"],
    key: ["C"],
    why: "The classifier correctly labels 990 of 1,000 machines. It catches none of the faults and labels every healthy machine correctly. The two class recalls are 0% and 100%, whose mean is 50%.",
    repair: "Compute each class’s recall first, then compare how accuracy and balanced accuracy combine them."
  },
  {
    id: "metric-f1", topic: "metrics", skill: "Compute F1 from alerts and misses", type: "NAT", marks: 2,
    prompt: "At one threshold, the system has 18 true positives, 8 false positives, and 6 false negatives. Give F1 as a decimal between 0 and 1.",
    key: [0.72, 0.72],
    why: "Precision is 18/26 and recall is 18/24. F1 is their harmonic mean. Using the counts directly, F1 = 2TP/(2TP + FP + FN) = 36/50 = 0.72.",
    repair: "Recalculate F1 after adding six false positives. Which of precision and recall changes?"
  },
  {
    id: "metric-roc-step", topic: "metrics", skill: "Translate newly flagged rows into an ROC step", type: "MCQ", marks: 2,
    prompt: "A validation set has 5 faulty and 10 healthy machines. You lower the score threshold and add exactly two alerts, both for faulty machines. How does the point move on an ROC plot with false-positive rate on the horizontal axis?",
    options: [
      "Right by 0.2, with no change in height.",
      "Up by 0.2, with no horizontal change.",
      "Right by 0.4 and up by 0.4.",
      "Up by 0.4, with no horizontal change."
    ],
    key: ["D"],
    why: "Two extra faulty machines become true positives, so TPR rises by 2/5. No healthy machine becomes a false positive, so FPR stays fixed.",
    repair: "Now replace one of the newly flagged faulty machines with a healthy machine. Calculate the change along each axis."
  },
  {
    id: "metric-auc", topic: "metrics", skill: "Compute AUC by comparing positive-negative pairs", type: "NAT", marks: 2,
    prompt: "The scores for two faulty machines are 0.9 and 0.5. The scores for three healthy machines are 0.8, 0.5, and 0.2. A higher score means the model ranks a machine as more likely to have a fault. Compute ROC AUC as a decimal between 0 and 1. A tied positive-negative pair counts as half a win.",
    key: [0.75, 0.75],
    why: "The 0.9 score wins all three comparisons. The 0.5 score wins one and ties one, giving 1.5 more wins. The result is (3 + 1.5)/6 = 0.75.",
    repair: "List the six pairs. Then add 0.1 to every score and explain which pair comparisons change."
  },
  {
    id: "metric-budget", topic: "metrics", skill: "Choose an ROC operating point under a constraint", type: "MCQ", marks: 2,
    prompt: "The maintenance team can tolerate alerts on at most 5% of healthy machines. Among the tested thresholds that meet this limit, it wants to catch the most faults. Which threshold should it select on the validation data?",
    table: {caption: "Candidate thresholds", headers: ["Threshold", "False-positive rate", "True-positive rate"], rows: [
      ["0.90", "1%", "20%"], ["0.75", "4%", "55%"], ["0.60", "5%", "70%"], ["0.40", "11%", "80%"]
    ]},
    options: ["0.90", "0.75", "0.60", "0.40"],
    key: ["C"],
    why: "The 5% limit is inclusive. Among thresholds with FPR at or below 5%, threshold 0.60 gives the highest true-positive rate. ROC AUC describes ranking across thresholds and cannot choose the operating point for this constraint by itself.",
    repair: "Pick a threshold again with a strict limit of less than 5%, then with a limit of 12%. Explain each choice."
  },
  {
    id: "metric-cost", topic: "metrics", skill: "Distinguish weighted F-scores from actual error costs", type: "MSQ", marks: 2,
    prompt: "Missing a fault costs the team eight times as much as an unnecessary alert. On validation, threshold A has 3 false negatives and 16 false positives. Threshold B has 5 false negatives and 4 false positives. Assume all other costs are equal. Which statements are true?",
    options: [
      "Threshold A has the lower total error cost on validation.",
      "F₂ emphasizes recall more than F₁ does.",
      "Maximizing F₂ is guaranteed to minimize 8 × FN + FP.",
      "The thresholds have different AUCs because they produce different confusion matrices for the same scoring model."
    ],
    key: ["A", "B"],
    why: "In units of one false positive, A costs 8×3 + 16 = 40 and B costs 8×5 + 4 = 44. F₂ emphasizes recall, but it does not directly encode an 8-to-1 cost ratio. Changing the threshold moves the operating point while leaving the underlying scores and AUC fixed.",
    repair: "Find the false-negative cost at which the two thresholds tie. Explain which threshold wins on either side."
  }
];

export function gradeAttempt(responses, unsure) {
  return questions.map(question => {
    const answer = responses[question.id];
    return {
      id: question.id, topic: question.topic, skill: question.skill,
      marks: question.marks, answer: answer ?? null, unsure: Boolean(unsure[question.id]),
      ...gradeQuestion(question, question.key, answer)
    };
  });
}

export function reviewFocus(results) {
  const severity = result => (result.correct ? 0 : 2) + (result.unsure ? 1 : 0);
  return results.filter(result => severity(result) > 0)
    .sort((a, b) => severity(b) - severity(a) || b.marks - a.marks)
    .slice(0, 3);
}
