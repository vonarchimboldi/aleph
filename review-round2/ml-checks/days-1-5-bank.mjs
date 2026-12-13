import {fromSavedIds as earlierQuestions, topics as earlierTopics} from "./days-1-4-bank.mjs";

export const topics = {...earlierTopics, perceptron:"Day 5 · The perceptron algorithm"};

export const core = [
  {
    id:"fit-generalization", topic:"fit", skill:"Distinguish underfitting from overfitting",
    prompt:"Three models predict trip times. The simple model scores 8 minutes MAE on training and 9 on fresh validation trips. A moderate model scores 4 and 5. A highly flexible model scores 1 and 10. Which interpretation fits these results?",
    choices:[
      "Pick the highly flexible model, since the lowest training error implies the lowest future error.",
      "Pick the simple model. Its small train–validation gap proves it fits well.",
      "Pick the moderate model on validation. The simple model may underfit, and the flexible one shows signs of overfitting."
    ],
    answer:2,
    why:"The moderate model gives the lowest validation error. The simple model does poorly even during fitting. The most flexible model fits training very well and loses that advantage on fresh trips.",
    repair:"Put the three models in order by training error, then by validation error. Explain the reversal."
  },
  {
    id:"neighbors-smoothing", topic:"fit", skill:"Explain why changing k can help or hurt",
    prompt:"A 1-nearest-neighbor regressor almost exactly fits the development data. Validation error first falls as k rises and then increases for very large k. Which explanation is plausible?",
    choices:[
      "Averaging neighbors can reduce sensitivity to noise. Averaging too many can smooth away real local patterns.",
      "A large k must overfit because it reads more training labels per prediction.",
      "The larger the k, the weaker the training fit and the better the validation fit are guaranteed to be."
    ],
    answer:0,
    why:"A small neighborhood is flexible and sensitive to individual examples. Some averaging can help on unseen inputs. A very large neighborhood can hide real differences between nearby regions.",
    repair:"Sketch two regions with different average outcomes and one noisy point. Say what changes when a neighborhood crosses the boundary."
  },
  {
    id:"validation-rows", topic:"cv", skill:"Compare holdout, five-fold and leave-one-out",
    prompt:"There are 60 development rows. A single holdout uses 48 for training and 12 for validation. For the same candidate, which statement about five-fold and leave-one-out is true?",
    choices:[
      "Five-fold makes five fits on 48 rows. Leave-one-out makes 60 fits on 59 rows. Each method scores every row using a fit that excluded it.",
      "Five-fold makes one fit on all 60 rows and evaluates it five times. Leave-one-out makes 60 fits on 59 rows.",
      "Five-fold trains on 12 rows per fit. Leave-one-out trains once on all 60 rows."
    ],
    answer:0,
    why:"A single holdout only scores its 12 validation rows. Five-fold rotates a different 12-row group into validation each time. Leave-one-out rotates one held-out row at a time.",
    repair:"Compare how often each row is scored on this single holdout and on five-fold cross-validation."
  },
  {
    id:"split-sequence", topic:"cv", skill:"Keep fitting and selection separate from the final test",
    prompt:"You choose between two models using cross-validation and standardize one input. You also have a locked test set. Which sequence answers how the chosen pipeline performs on fresh data?",
    choices:[
      "Fit the scaler on all development and test rows. Use that scaler in every fold.",
      "Fit the scaler in each fold using validation rows. Choose by the locked test error.",
      "Fit the scaler on the training rows inside each fold. Choose using fold validation errors. Refit on all development rows, then evaluate once on the locked test."
    ],
    answer:2,
    why:"Each fold needs preprocessing fitted without its validation rows. The test set is reserved for evaluating the already chosen pipeline, including its scaler fitted on the development data.",
    repair:"Draw a boundary around the data seen at each fit. Trace where the test inputs are first used."
  },
  {
    id:"equal-accuracy", topic:"metrics", skill:"Read accuracy and recall from counts",
    prompt:"Of 120 orders, 20 have an issue. Rule A flags none. Rule B catches 15 issues and raises 15 false alarms. Which comparison is true?",
    choices:[
      "Rule B has higher accuracy because it catches 15 issues.",
      "Both have the same accuracy. Rule B has higher recall.",
      "Both have the same recall. Rule A has higher accuracy."
    ],
    answer:1,
    why:"A gets 100 healthy orders right and catches no issues. B gets 85 healthy orders right and catches 15 issues. Both get 100 of 120 correct. B catches 15 of 20 issues, while A catches none.",
    repair:"Name which error count improved and which worsened when moving from A to B."
  },
  {
    id:"precision-f1-cutoff", topic:"metrics", skill:"Compare precision, recall and F1 after tightening a cutoff",
    prompt:"There are 20 actual issues. A loose cutoff catches 15 and gives 15 false alarms. A stricter cutoff catches 10 and gives 5 false alarms. What changes when you tighten the cutoff?",
    choices:[
      "Precision rises, recall falls, and F1 falls.",
      "Precision rises, recall falls, and F1 rises.",
      "Precision falls, recall rises, and F1 stays the same."
    ],
    answer:0,
    why:"Precision rises from 15/30 to 10/15, while recall falls from 15/20 to 10/20. F1 goes from 30/(30 + 15 + 5) = 0.60 to 20/(20 + 5 + 10) ≈ 0.57. A rise in precision alone doesn’t guarantee a rise in F1.",
    repair:"Circle the denominator in precision and in recall. Explain why the stricter cutoff changes them differently."
  },
  {
    id:"auc-operating-point", topic:"metrics", skill:"Choose a cutoff for a false-positive budget",
    prompt:"On validation, model A has ROC AUC 0.90 and a cutoff with FPR 5% and recall 48%. Model B has AUC 0.84 and a cutoff with FPR 5% and recall 56%. These are the highest-recall cutoffs each model offers within a 5% FPR limit. Which should the team choose if it wants the highest recall within the limit?",
    choices:[
      "A, because the higher AUC guarantees higher recall at every false-positive rate.",
      "Either, because their false-positive rates are equal.",
      "B, because at the allowed false-positive rate it catches more positives."
    ],
    answer:2,
    why:"Both fit the budget at the stated cutoffs. B catches more of the positives there. AUC summarizes the score ranking over all cutoffs and can favor a model that performs worse in the region you care about.",
    repair:"Mark both points on ROC axes. Explain why the decision depends on those points instead of the whole area."
  },
  {
    id:"rmse-priority", topic:"forecast", skill:"Compare MAE, MSE and RMSE under a large miss",
    prompt:"Across four trips, model A misses by 0, 0, 8 and 0 minutes. Model B misses by 3 minutes on every trip. Which model wins on each error metric?",
    choices:[
      "A wins on all three because it gets three trips exactly right.",
      "A wins on MAE. B wins on MSE and RMSE.",
      "B wins on MSE. A wins on RMSE because it is measured in minutes."
    ],
    answer:1,
    why:"MAE is 2 minutes for A and 3 for B. MSE is 16 minutes² for A and 9 for B. RMSE is 4 minutes for A and 3 for B. Squaring makes the large miss matter more, and taking a square root preserves the MSE ranking.",
    repair:"Find the size of A’s single miss that would make the two models tie on RMSE."
  },
  {
    id:"forecast-denominators", topic:"forecast", skill:"Handle zero demand and the WMAPE denominator",
    prompt:"Two stores sell 20 and 180 units. A model misses by 6 units at each. Then you add a third store with zero actual orders and a forecast of 4. Which statement uses ordinary MAPE and WMAPE = total absolute error / total absolute actuals?",
    choices:[
      "After the third store, ordinary MAPE is undefined. WMAPE rises from 6% to 8%.",
      "After the third store, WMAPE stays at 6% because the third actual is zero.",
      "After the third store, both percentages are undefined."
    ],
    answer:0,
    why:"MAPE divides by actuals one store at a time, which fails at zero. WMAPE pools errors, so the new store raises the numerator from 12 to 16 and leaves the denominator at 200.",
    repair:"Compute MAPE on the original two stores. Explain why it gives the quiet store more influence than WMAPE does."
  },
  {
    id:"quantile-eta", topic:"forecast", skill:"Compute asymmetric quantile loss",
    prompt:"A trip takes 24 minutes. For a P75 ETA, compare quoting 20 minutes with quoting 28 minutes. Which pair gives the pinball losses in that order?",
    choices:["1 and 3.","2 and 2.","3 and 1."],
    answer:2,
    why:"Quoting 20 undershoots by 4 and costs 0.75 × 4 = 3. Quoting 28 overshoots by 4 and costs (1 − 0.75) × 4 = 1. On many similar trips you can assess P75 coverage. The loss also charges for making the quote too long.",
    repair:"Calculate the loss of quoting 100 minutes. Explain why reporting only coverage would miss this problem."
  },
  {
    id:"eta-huber-tail", topic:"forecast", skill:"Use Huber loss and error direction for ETA",
    prompt:"An ETA system uses Huber loss with δ = 3 minutes, then doubles the loss when actual time exceeds the quote. An already optimistic ETA is 8 minutes too short. If it becomes 9 minutes too short, how much does its loss increase?",
    choices:["0, because Huber stops penalizing beyond δ.","6, because each extra minute adds δ before the direction weight.","17, because the loss remains squared in the tail."],
    answer:1,
    why:"Both misses are beyond δ. Huber has a linear tail there, so one extra minute adds 3 before weighting, or 6 after doubling. The heavier side is the one where the customer waits longer than the quote.",
    repair:"Repeat the calculation for an ETA that becomes one minute too long in the same tail. Compare the two costs."
  },
  {
    id:"perceptron-skip", topic:"perceptron", skill:"Compute the score and decide whether to update",
    prompt:"Use the lesson’s rule, with labels ±1 and ties triggering updates. Start at w = (2, −1), b = 1. Process x = (1, 4) with label y = −1. What happens?",
    choices:[
      "The score is −1 and the signed score is +1. Keep w and b.",
      "The score is −1 and the signed score is −1. Subtract x from w and decrease b.",
      "The score is 1 and the signed score is −1. Keep w and b."
    ],
    answer:0,
    why:"The score is 2 − 4 + 1 = −1. Multiplying by the label −1 gives signed score +1. The reading is correctly classified, so there is no update.",
    repair:"Change only the label to +1 and trace what happens this time."
  },
  {
    id:"perceptron-two-steps", topic:"perceptron", skill:"Trace two updates including a tie",
    prompt:"Start at w = (0, 0), b = 0 with step size 1 and update on ties. Process x₁ = (1, 2) with y₁ = +1, then x₂ = (0, 1) with y₂ = −1. What is the final state, and what score does it give x₂?",
    choices:[
      "w = (1, 2), b = 1. The new score on x₂ is 3.",
      "w = (1, 1), b = 1. The new score on x₂ is 2.",
      "w = (1, 1), b = 0. The new score on x₂ is 1."
    ],
    answer:2,
    why:"The first point is a tie. It adds (1, 2) and raises b to 1. The second point then scores 3, wrong for a negative. Subtract (0, 1) and lower b to 0. Its new score is 1, an improvement even though it is still on the wrong side.",
    repair:"Write a before-and-after row for each point, including its signed score."
  },
  {
    id:"perceptron-progress", topic:"perceptron", skill:"Predict how much one update changes a signed score",
    prompt:"A negative example x = (0, 2) initially scores +7. Apply one perceptron update with step size 1, including the bias. What happens to the score on that same example?",
    choices:[
      "It drops to 3. Only the weights affect the score.",
      "It drops to 2. The update moves it toward the correct side but does not fix the mistake yet.",
      "It becomes −7. One update always flips the predicted class."
    ],
    answer:1,
    why:"Subtracting x changes its own score by −(0² + 2²) = −4. Subtracting 1 from b contributes another −1. The result is 7 − 5 = 2. Its signed score rises from −7 to −2.",
    repair:"Work the same example once with b held fixed and once with the bias updated."
  },
  {
    id:"perceptron-xor", topic:"perceptron", skill:"Decide whether the features admit a separator",
    prompt:"The points (1, 1) and (−1, −1) are positive. The other two corners are negative. What can make a perceptron separate these four points?",
    choices:[
      "More passes alone. A finite dataset guarantees that training eventually stops.",
      "Add x₁x₂ as a feature. It has opposite signs on the two classes, which one line in the original features could not separate.",
      "Change only b. That rotates the boundary until the diagonals fall on opposite sides."
    ],
    answer:1,
    why:"One affine score at the center would have to be positive as the average of the positive diagonal, and negative as the average of the negative diagonal. The product is +1 on the positive corners and −1 on the others.",
    repair:"Write the four feature products. Explain what would happen if you multiplied both weights and the bias by the same positive constant without adding a feature."
  }
];

const alternatives = {
  fit: {
    replaces:"neighbors-smoothing", id:"neighbors-transfer", topic:"fit", skill:"Separate noisy labels from improvement on new data",
    prompt:"A nearest-neighbor model copies all training labels exactly, including labels you know are noisy. What would actually test whether averaging more neighbors helps?",
    choices:[
      "Compare it with a larger-k model on the same unseen examples using the same error metric.",
      "Choose 1-NN from its training error, then check whether it can still reproduce the training labels.",
      "Fit on the unseen examples first so that their predictions can be compared fairly."
    ],
    answer:0, why:"An unseen comparison measures whether reducing sensitivity to noisy labels helps on new examples.",
    repair:"Construct a small set where smoothing one label improves a new prediction."
  },
  cv: {
    replaces:"split-sequence", id:"fold-leakage", topic:"cv", skill:"Identify information leaking into a validation fold",
    prompt:"For each fold you compute a normalization maximum on all development rows before fitting the model. Which change makes the validation fold behave more like unseen data?",
    choices:[
      "Keep the same maximum because it does not use labels.",
      "Compute the maximum from the validation fold for that fit.",
      "Compute the maximum from the training portion for that fit and use it unchanged on the validation fold."
    ],
    answer:2, why:"Fitting normalization on all development rows lets validation values shape the feature representation. Estimate it on training rows, then apply it to unseen rows.",
    repair:"Give an example where including a validation outlier changes the scale."
  },
  metrics: {
    replaces:"auc-operating-point", id:"cost-operating-point", topic:"metrics", skill:"Choose a cutoff using the relative cost of misses",
    prompt:"At cutoff A the team has 2 misses and 13 false alarms. At cutoff B it has 4 misses and 5 false alarms. On the same validation set, a miss costs 5 units and a false alarm costs 1. Which cutoff has lower loss?",
    choices:["B costs 18 units.","A costs 23 units, below B’s 25.","They tie at 23 units."],
    answer:1, why:"A costs 2 × 5 + 13 = 23. B costs 4 × 5 + 5 = 25. AUC alone would not tell you the error cost at either cutoff.",
    repair:"Find the cost of a miss that would make the two choices tie."
  },
  forecast: {
    replaces:"forecast-denominators", id:"quiet-store-transfer", topic:"forecast", skill:"Compare per-store and pooled percentage errors",
    prompt:"Actual orders are 10 and 90 for two stores. Each forecast misses by 9 units. What are MAPE and WMAPE?",
    choices:["MAPE 50%. WMAPE 18%.","MAPE 18%. WMAPE 50%.","Both are 18%."],
    answer:0, why:"MAPE gives equal weight to the 90% and 10% store errors. WMAPE pools 18 missed units over 100 actual units.",
    repair:"Explain what changes for each metric if you give both stores the same actual volume."
  }
};

export function reviewQuestions(prior) {
  if (!Number.isFinite(Date.parse(prior?.completedAt))) return core;
  const earlier = earlierQuestions(prior.questionIds);
  if (!earlier || !prior.answers || !prior.unsure) return core;
  const totals = new Map();
  for (const question of earlier) {
    const response = prior.answers[question.id];
    if (!Number.isInteger(response) || !question.choices[response]) continue;
    const score = response!==question.answer ? 2 : Number(Boolean(prior.unsure[question.id]));
    totals.set(question.topic,(totals.get(question.topic) ?? 0)+score);
  }
  const focus = [...totals].sort((a,b)=>b[1]-a[1])[0];
  if (!focus?.[1]) return core;
  const alternative = alternatives[focus[0]];
  return core.map(question=>question.id===alternative.replaces ? alternative : question);
}

export function fromSavedIds(ids) {
  if (!Array.isArray(ids) || ids.length!==core.length) return null;
  const variants=Object.values(alternatives);
  const selected=ids.map((id,i)=>id===core[i].id ? core[i] : variants.find(item=>item.id===id && item.replaces===core[i].id));
  return selected.every(Boolean) && selected.filter((item,i)=>item!==core[i]).length<=1 ? selected : null;
}
