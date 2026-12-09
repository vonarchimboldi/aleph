export const topics = {
  fit: "Overfitting and underfitting",
  flexibility: "Model flexibility",
  holdout: "Single holdout",
  folds: "Leave-one-out and five-fold CV",
  selection: "Model selection and final testing",
  transfer: "Matching validation to deployment"
};

function q(id, topic, prompt, choices, correct, why) {
  return {id, topic, prompt, choices, correct, why};
}

export const first = [
  q("01","fit","The true relationship curves upward. A straight line makes large, systematic errors on both the training data and a fresh sample. What is the strongest diagnosis?",
    ["A misleadingly easy validation split","Underfitting","Overfitting","Perfect generalization"],1,
    "The errors are systematic even on the training data, and the straight line cannot represent the curved pattern."),
  q("02","fit","A high-degree curve improves training error from 3 to 0 but makes fresh-data error worse than a simpler curve. Which observation is the clearest evidence of overfitting?",
    ["The high-degree curve has more coefficients","The training error reaches zero","The training set is finite","The extra flexibility helps training and hurts performance on fresh data"],3,
    "A lower training error can be real and still fail to carry over to data the model did not fit."),
  q("03","flexibility","Why can 1-nearest-neighbour regression score zero training MAE when each distance is distinct?",
    ["The observation being scored is its own nearest training neighbour","The rule averages all targets","The rule learns the true curve whenever the targets are distinct","MAE ignores predictions at the training distances"],0,
    "The closest training distance is the row itself, so its observed target is returned."),
  q("04","flexibility","What usually changes when a nearest-neighbour regressor averages more neighbours?",
    ["It becomes more sensitive to a single unusual target","Its validation error is guaranteed to decrease","It smooths local variation and can blur a sharp feature","It becomes a polynomial fit"],2,
    "Averaging more neighbours reduces the influence of any single target, which also makes sharp local patterns harder to capture."),
  q("05","holdout","One holdout split prefers a quadratic and another prefers a line. What could explain both results?",
    ["The folds must have unequal sizes","The scores depend on which rows were fitted and which were scored","One split must have used the wrong loss","A quadratic cannot be evaluated on unseen rows"],1,
    "The training rows determine the fit, and the validation rows determine which prediction errors contribute to its score."),
  q("06","holdout","You reserve 4 of 20 observations for one validation split. For a fixed candidate, what do you fit and score?",
    ["Fit on 20, score on 4","Fit on 4, score on 16","Fit four separate models on 19 rows","Fit on 16, score on the 4 reserved rows"],3,
    "A single holdout trains once per candidate on the nonreserved rows, then scores predictions for the reserved rows."),
  q("07","folds","There are 20 development rows and five equally sized folds. For each candidate, what happens?",
    ["Five fits, each on 16 rows and scored on 4","Four fits, each on 15 rows and scored on 5","Five fits, each on 4 rows and scored on 16","One fit on all 20 rows, scored in five batches"],0,
    "One group of four is held out in each fit. The other four groups supply 16 training rows."),
  q("08","folds","What is true of leave-one-out and five-fold CV on the same 20 rows?",
    ["Every row is scored five times in five-fold CV","Both use the same training rows for each prediction","Both score each row once, but a leave-one-out fit uses 19 training rows instead of 16","Leave-one-out uses one fit because each fold has one row"],2,
    "Both methods give each observation a turn as validation data, with different training-set sizes and membership."),
  q("09","selection","Five-fold CV on the development data prefers a line. An independent test set is available. What do you do next?",
    ["Keep retuning the line until its test error stops falling","Fit the line on all development rows and evaluate that fixed fit on the test set","Average training error and test error to pick a model","Report the winning CV score as independent test evidence"],1,
    "Use the development data to choose and fit the candidate. Keep the separate test data out of model selection."),
  q("10","selection","You compare a line and a quadratic by five-fold CV. Which comparison uses the fairest design?",
    ["Give each candidate its favourite folds","Score the line by MAE and the quadratic by training MSE","Use five folds for the line and a single split for the quadratic","Use the same folds and scoring rule for both candidates"],3,
    "Shared folds make the candidates predict the same held-out observations, under the same loss."),
  q("11","transfer","The delivery log covers 1–10 km. Which split best rehearses predicting distances beyond the training range?",
    ["Train on 1–8 km and validate on 9–10 km","Train on 1, 3, 5, 7 and 9 km and validate on 2, 4, 6, 8 and 10 km","Train on 3–10 km and validate on 1–2 km","Train on all ten distances and validate on 9–10 km"],0,
    "The first split puts every validation distance above every training distance, matching the direction of the deployment change."),
  q("12","transfer","A 3-nearest-neighbour regressor is fitted using deliveries between 1 and 10 km. Why does it predict the same value at 12 and 15 km?",
    ["The true delivery times must be equal","It projects a straight line with slope zero","Both queries have the same three nearest training distances","The validation fold always contains 12 and 15 km"],2,
    "Beyond the largest training distance, the three largest observed distances are always the nearest three.")
];

export const followup = [
  q("f01","fit","A constant predictor cannot follow a strong seasonal pattern. Training and held-out errors are both large. What should you investigate first?",
    ["Whether the predictor can represent the seasonal pattern","Whether the test score was reported to two decimals","Whether leave-one-out has enough fits","Whether training error was low enough to show memorization"],0,
    "A constant cannot express a seasonal pattern. Compare a candidate that can, using fresh predictions."),
  q("f02","fit","A curve fits every noisy training point. When a few training observations are replaced, the curve swings and fresh-data errors increase. Which problem is most consistent with that evidence?",
    ["A label-free scoring rule","Underfitting from too little flexibility","Overfitting to the training sample","An error caused by the number of folds alone"],2,
    "The fit is sensitive to sample-specific noise, and its flexibility hurts predictions outside that sample."),
  q("f03","flexibility","Two 3-NN queries share all three nearest neighbours. What must be true of their predictions if the model uses an unweighted average?",
    ["The queries must have identical features","The predicted means are equal","The observed targets must match","The predictions are independent"],1,
    "With the same three targets and uniform weights, the average is the same."),
  q("f04","flexibility","A quadratic and a straight line are least-squares fitted on the same data with intercepts. What can you conclude about their training squared error?",
    ["The line cannot have greater error","Both errors must match","The more flexible fit must win on fresh data","The quadratic cannot have greater training squared error"],3,
    "The quadratic family includes every line when the quadratic coefficient is zero."),
  q("f05","holdout","A validation set consists of just two rows and one is unusual. What is a concern when the winning model changes if you swap those rows?",
    ["The single-split conclusion is sensitive to which examples are scored","The model was necessarily trained on those rows","The scoring rule must be broken","The unusual row must be deleted"],0,
    "A few observations can dominate a small holdout score. Cross-validation spreads scoring across more rows."),
  q("f06","holdout","You fit two candidates on 18 rows and score both on the same 6 reserved rows. How many fits does this single split require in total?",
    ["One","Six","Two","Twelve"],2,
    "There is one training run for each of the two candidates."),
  q("f07","folds","There are 30 development rows with equal folds. How many rows are used per fit in five-fold CV and in leave-one-out, respectively?",
    ["6 and 1","24 and 29","25 and 29","24 and 30"],1,
    "Five-fold CV holds out six rows per fit. Leave-one-out holds out one."),
  q("f08","folds","In five-fold CV, consider one particular observation. In how many folds does it supply a validation error and in how many is it part of training?",
    ["Five validation, zero training","Four validation, one training","One validation, zero training","One validation, four training"],3,
    "Each row belongs to one held-out group and can be used in the other four fits."),
  q("f09","selection","A team checks the test set after each of 12 model revisions and chooses the best-scoring version. What should it use for an independent final evaluation?",
    ["A new untouched test set","The lowest of those 12 scores","The first of those 12 scores","Training error on the selected version"],0,
    "The team used the old test set to choose a version, so independent evidence must come from fresh data."),
  q("f10","selection","Why might the error of a model fitted to all 30 development rows differ from its five-fold CV estimate?",
    ["CV evaluates the model only on training predictions","CV estimates models with a different loss by definition","Each CV fit used 24 training rows, and the final fit used all 30","The final fit necessarily has zero fresh-data error"],2,
    "Each CV fold fits the same procedure on a subset. The refit can differ because it sees more training examples."),
  q("f11","transfer","Several photos come from each camera. The system will be deployed on cameras absent from the log. What validation split best rehearses that?",
    ["Mix pictures from each camera across training and validation","Hold out entire cameras together","Train and validate on every camera","Hold out only the first photograph from each camera"],1,
    "Keep cameras intact when splitting so validation measures transfer to sources the model did not encounter during fitting."),
  q("f12","transfer","A classifier will be retrained every month and used to predict the following month. Which small rehearsal best matches that order?",
    ["Train on all months and score the first","Train on the newest month and score the oldest","Shuffle all dates and ignore chronology","Fit on earlier months and score on the next month"],3,
    "A forward split mimics the actual sequence of information available at deployment.")
];

export function grade(questions, answers) {
  return questions.map(question => {
    const answer = answers[question.id];
    if (!Number.isInteger(answer) || !question.choices[answer]) throw new Error("Answer every question.");
    return {id: question.id, topic: question.topic, answer, correct: answer === question.correct};
  });
}

export function nextQuestions(report) {
  const missed = Object.fromEntries(Object.keys(topics).map(topic => [topic, 0]));
  for (const item of report) {
    if (!item.correct && Object.hasOwn(missed, item.topic)) missed[item.topic]++;
  }
  const carry = [];
  const remaining = [];
  for (const topic of Object.keys(topics)) {
    const [first, second] = followup.filter(question => question.topic === topic);
    carry.push(first);
    remaining.push(second);
  }
  remaining.sort((a,b) => missed[b.topic] - missed[a.topic]);
  return [...carry, ...remaining.slice(0,4)].sort((a,b) =>
    missed[b.topic] - missed[a.topic]);
}
