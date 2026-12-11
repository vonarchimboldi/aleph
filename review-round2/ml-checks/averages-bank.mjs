export function weightedMean(values, weights) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (total <= 0) throw new RangeError("The total weight must be positive.");
  return values.reduce((sum, value, i) => sum + value * weights[i], 0) / total;
}

export function scaleToRange(value, low, high) {
  return (value - low) / (high - low);
}

const number = value => new Intl.NumberFormat("en", {maximumFractionDigits: 2}).format(value);
const pct = value => `${number(100 * value)}%`;
const row = (label, value, unit = "", max = 1) => ({
  label, display: `${number(value)}${unit}`, fraction: value / max
});
const rate = (label, fraction) => ({label, display: pct(fraction), fraction});

export const experiments = [
  {
    id: "add-row", title: "Add one forecast", skill: "Predict how a mean moves",
    setup: "Three forecasts missed by 4, 8, and 12 minutes. Their mean absolute error was 8 minutes. A fourth forecast misses by 4 minutes.",
    prompt: "What happens to the mean absolute error?",
    choices: ["It drops to 7 minutes.", "It stays at 8 minutes.", "It drops to 6 minutes."],
    correct: 0, reveal: "Add the forecast",
    run(extra = 4) {
      const old = 8;
      const next = (24 + extra) / 4;
      return {
        rows: [row("Original mean", old, " min", 20), row("New mean", next, " min", 20)],
        math: `Original mean: 24 ÷ 3 = 8. New mean: (24 + ${extra}) ÷ 4 = ${number(next)}.`
      };
    },
    control: {label: "Fourth forecast’s absolute error", min: 0, max: 20, start: 4, unit: " min"},
    why: "An added value pulls the mean toward itself. For the original three forecasts, the sum was already 24. Adding another 4 changes both the sum and the count. Adding a value equal to the old mean would leave the mean unchanged.",
    reflect: "Move the slider until the mean is unchanged. Can you predict which side of that value will raise the mean?"
  },
  {
    id: "group-size", title: "Combine two groups", skill: "Pool using group sizes",
    setup: "A delivery model misses by 2 minutes on average across 90 city trips and by 8 minutes across 10 rural trips.",
    prompt: "If every trip counts once, where should the overall mean land?",
    choices: ["Exactly halfway between 2 and 8.", "Closer to 8 minutes.", "Closer to 2 minutes."],
    correct: 2, reveal: "Pool the trips",
    run(rural = 10) {
      const city = 100 - rural;
      const next = weightedMean([2, 8], [city, rural]);
      return {
        rows: [row("Each group counts equally", 5, " min", 8), row("Each trip counts equally", next, " min", 8)],
        math: `(${city} × 2 + ${rural} × 8) ÷ 100 = ${number(next)} minutes.`
      };
    },
    control: {label: "Rural trips out of 100", min: 1, max: 99, start: 10},
    why: "Multiplying each mean by its group size gives that group’s total error. Add the totals and divide by the number of trips. Averaging the two group means directly answers a different question: how large is the error when each group gets equal weight?",
    reflect: "Change the number of rural trips. When do the two averages agree? Which average would let a small group count as much as a large one?"
  },
  {
    id: "normalize-weights", title: "Double the weights", skill: "Distinguish relative weights from weighted totals",
    setup: "Two forecasts miss by 2 and 8 minutes. You give them weights 1 and 3. The weighted mean is (1 × 2 + 3 × 8) ÷ (1 + 3) = 6.5 minutes.",
    prompt: "What happens when you double both weights, to 2 and 6?",
    choices: ["The weighted mean doubles.", "The weighted mean stays at 6.5.", "The weighted mean drops to 3.25."],
    correct: 1, reveal: "Double both weights",
    run(second = 6) {
      const sum = 2 * 2 + second * 8;
      const total = 2 + second;
      return {
        rows: [
          row("Original weighted mean", 6.5, " min", 8),
          row("New weighted mean", weightedMean([2, 8], [2, second]), " min", 8)
        ],
        math: `New weighted sum = ${sum}. Total weight = ${total}. Weighted mean = ${sum} ÷ ${total} = ${number(sum / total)} minutes. The 8-minute miss gets ${pct(second / total)} of the weight.`
      };
    },
    control: {label: "Weight on the 8-minute miss, with the other weight fixed at 2", min: 1, max: 12, start: 6},
    why: "When both weights double, the weighted sum doubles from 26 to 52 and the total weight doubles from 4 to 8. The two factors of 2 cancel. Dividing each weight by the total is called normalizing the weights. Both 1:3 and 2:6 give shares of 25% and 75%.",
    reflect: "Now raise only the weight on the larger miss. Which way does the mean move? What would happen if the two misses were equal?"
  },
  {
    id: "change-denominator", title: "Count the same 12 hits two ways", skill: "Name the denominator for precision and recall",
    setup: "There are 20 faulty machines. A classifier sends 30 alerts, of which 12 are for faulty machines.",
    prompt: "Which is higher, the share of faults caught (recall) or the share of alerts that are real faults (precision)?",
    choices: ["Recall.", "Precision.", "They are equal because both count the same 12 hits."],
    correct: 0, reveal: "Compare the rates",
    run(extra = 0) {
      const alerts = 30 + extra;
      return {
        rows: [rate("Recall · share of actual faults caught", 12 / 20), rate("Precision · share of alerts that are real faults", 12 / alerts)],
        math: `Recall = 12 ÷ 20 = 60%. Precision = 12 ÷ ${alerts} = ${pct(12 / alerts)}.`
      };
    },
    control: {label: "Extra false alerts", min: 0, max: 20, start: 0},
    why: "Both rates count the same 12 correct alerts. Recall divides by the 20 machines with a fault. Precision divides by the 30 alerts sent. The same numerator gives a larger fraction when you divide by a smaller positive number.",
    reflect: "Add 10 false alerts with the slider. Say which denominator changed and why the other one stayed fixed."
  },
  {
    id: "percent-change", title: "Compare rates across days", skill: "Distinguish percentage points from relative change",
    setup: "Yesterday, 20 of 100 healthy machines got a false alert. Today, 30 of 300 healthy machines got one.",
    prompt: "Which description is correct?",
    choices: [
      "The rate fell by 10%, and there were fewer false alerts.",
      "The rate fell by 50 percentage points, and there were more false alerts.",
      "The rate fell by 10 percentage points, and there were more false alerts."
    ],
    correct: 2, reveal: "Compare the days",
    run() {
      const old = 20 / 100;
      const now = 30 / 300;
      return {
        rows: [rate("Yesterday’s false-positive rate", old), rate("Today’s false-positive rate", now)],
        math: `20 ÷ 100 = ${pct(old)}. 30 ÷ 300 = ${pct(now)}. Difference = ${number(100 * (old - now))} percentage points. Relative decrease = (20% − 10%) ÷ 20% = ${pct((old - now) / old)}.`
      };
    },
    why: "The raw count grew from 20 to 30. The number of healthy machines grew faster, so the rate fell. Subtract the rates for percentage points. Divide the difference by the starting rate for relative change.",
    reflect: "Suppose tomorrow the rate rises from 10% back to 20%. The change is again 10 percentage points. What is the relative increase and why does it differ from the relative decrease?"
  },
  {
    id: "reference-range", title: "Change the reference range", skill: "Keep a training normalization fixed",
    setup: "You scale a sensor reading to its position within a reference range: (reading − minimum) ÷ (maximum − minimum). With a range from 10 to 30, reading 20 becomes 0.5. You then see a new reading of 50.",
    prompt: "If you include 50 in the reference range and recalculate it, what happens to the scaled value of the old reading 20?",
    choices: ["It grows to 0.75.", "It falls to 0.25.", "It stays at 0.5 because the reading itself stayed at 20."],
    correct: 1, reveal: "Recalculate the scale",
    run(high = 50) {
      const fixed = scaleToRange(20, 10, 30);
      const updated = scaleToRange(20, 10, high);
      return {
        rows: [row("Reading 20 using range 10–30", fixed), row(`Reading 20 using range 10–${high}`, updated)],
        math: `With the updated range: (20 − 10) ÷ (${high} − 10) = ${number(updated)}.`
      };
    },
    control: {label: "Maximum of the updated range", min: 30, max: 70, start: 50},
    why: "The distance from the minimum is still 10, but you are dividing by a longer range. In ML, fit this kind of scaling using training data and use that same range for validation or test data. With the training range 10–30, a new reading of 50 scales to 2. A new reading can fall outside the training range.",
    reflect: "Move the maximum and watch the old reading. In five-fold cross-validation, which rows should set the range for each fold?"
  }
];

export const check = [
  {
    id: "mean-check", skill: "Predict how a mean moves",
    prompt: "The mean of three numbers is 6. A fourth number is 10. What is the new mean?",
    choices: ["6", "7", "8"], correct: 1,
    why: "The first three sum to 18. Add 10 and divide by four to get 7."
  },
  {
    id: "pool-check", skill: "Pool using group sizes",
    prompt: "On one route a classifier catches 9 of 10 faults. On another it catches 45 of 90. What fraction of all faults does it catch?",
    choices: ["54%", "70%", "90%"], correct: 0,
    why: "There are 54 hits across 100 actual faults. The average of the route recalls, 70%, gives equal weight to each route. Pooling the counts gives equal weight to each fault."
  },
  {
    id: "weights-check", skill: "Distinguish relative weights from weighted totals",
    prompt: "Two errors are 2 and 8. Their weights change from 1 and 1 to 1 and 3. What happens to the weighted mean?",
    choices: ["It falls from 5 to 3.5.", "It stays at 5.", "It rises from 5 to 6.5."], correct: 2,
    why: "The higher error now gets three quarters of the weight. The new mean is (2 + 24) ÷ 4 = 6.5."
  },
  {
    id: "change-check", skill: "Distinguish percentage points from relative change",
    prompt: "Precision rises from 40% to 50%. How large is the relative increase?",
    choices: ["10%", "25%", "50%"], correct: 1,
    why: "The increase is 10 percentage points. Relative to the starting 40%, that is 10 ÷ 40 = 25%."
  },
  {
    id: "precision-check", skill: "Name the denominator for precision and recall",
    prompt: "Two thresholds each catch 10 of the same 20 faults. One sends 20 alerts and the other sends 40. Which comparison is true?",
    choices: [
      "The 40-alert threshold has higher recall.",
      "The 20-alert threshold has higher precision and the same recall.",
      "Both thresholds have the same precision because they catch the same faults."
    ],
    correct: 1,
    why: "Both recalls are 10/20. The 20-alert threshold has precision 10/20, while the 40-alert threshold has precision 10/40."
  },
  {
    id: "range-check", skill: "Keep a training normalization fixed",
    prompt: "The training range is 0–100. A validation example measures 125. With the original range, what is its scaled value?",
    choices: ["1.25", "1", "0.8"], correct: 0,
    why: "Use the same minimum and maximum as in training: (125 − 0) ÷ (100 − 0) = 1.25."
  }
];
