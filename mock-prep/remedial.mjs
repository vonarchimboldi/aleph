export const officialPractice = [
  {subject:"General Aptitude", focus:"Ratios and percentages", year:2024, questions:[5,8],
    task:"Name the reference total for each percentage. Write one equation before using the options."},
  {subject:"Probability and Statistics", focus:"Conditioning and expectations", year:2026, questions:[44,63],
    task:"Write the conditional mean or second moment before expanding any products. Say what independence or symmetry lets you simplify."},
  {subject:"Linear Algebra", focus:"Image, kernel and rank", year:2025, questions:[28,50],
    task:"Choose a basis for the distinguished subspace and its complement. Trace the operator on each."},
  {subject:"Calculus and Optimization", focus:"Stationary points and endpoints", year:2025, questions:[49,51],
    task:"List all candidates. For each claim, decide whether it concerns a local or global extremum, then test a boundary case."},
  {subject:"Programming and DSA", focus:"State and execution traces", year:2026, questions:[39,50],
    task:"Trace the smallest example by hand. Track either the live stack frames or which calls share mutable state."},
  {subject:"DBMS", focus:"Grain and aggregation", year:2026, questions:[51,60],
    task:"Write one row of the intermediate result. State what gets counted and which rows survive, including ties."},
  {subject:"Machine Learning", focus:"Validation and decision boundaries", year:2026, questions:[12],
    task:"Draw the training, validation and test sets. State which of them fit the model and which one gives a final estimate."},
  {subject:"AI", focus:"Entailment and countermodels", year:2026, questions:[24,48],
    task:"Translate each claim, then try to break it with a two-object model before writing a proof."}
];

const practiceByTopic=[
  ["General Aptitude", /ratio|percent/i, 2024, [5,8]],
  ["Probability and Statistics", /covariance|correlation|conditional expectation|independence/i, 2026, [44,63]],
  ["Probability and Statistics", /cdf|distribution function/i, 2026, [54]],
  ["Programming and DSA", /recursion|recursive|scope|closure|alias|mutat/i, 2026, [39,50]],
  ["Programming and DSA", /sort|partition/i, 2026, [15,49]],
  ["DBMS", /b\+?[- ]?tree|index/i, 2026, [41]],
  ["DBMS", /\b(sql|aggregation|join|count|null)\b/i, 2026, [51,60]],
  ["DBMS", /cube|warehouse|rollup|olap/i, 2026, [18]],
  ["Machine Learning", /validation/i, 2026, [12]],
  ["Machine Learning", /ridge|regulariz/i, 2026, [37,55]],
  ["AI", /entailment|predicate|quantifier/i, 2026, [24,48]]
];

export function practiceFor(subject,topic) {
  const exact=practiceByTopic.find(([name,pattern])=>name===subject&&pattern.test(topic));
  if(exact) return {year:exact[2],questions:exact[3],related:false};
  const broad=officialPractice.find(pack=>pack.subject===subject);
  return broad?{year:broad.year,questions:broad.questions,related:true}:null;
}
