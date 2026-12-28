# GATE DA 2027 mock design rubric

## References and exam format

Use the syllabus to check eligibility and the recent exam papers to calibrate reasoning and form. Use the official mock to learn the interface. IIT Madras says its mock does not indicate topic or question-type distribution.

- [2027 syllabus](https://gate2027.iitm.ac.in/exam_papers_and_syllabus) · [2027 paper pattern](https://gate2027.iitm.ac.in/question_paper_pattern) · [2027 interface mock](https://gate2027.iitm.ac.in/mock_test_links)
- [2024 DA paper](https://gate2026.iitg.ac.in/doc/download/2024/DA24S1.pdf) · [2025 DA paper](https://gate2026.iitg.ac.in/doc/download/2025/DA2025.pdf) · [2026 DA paper](https://gate2026.iitg.ac.in/doc/download/2026/QPs/DA.pdf)

The timed paper has 65 questions, 100 marks, and 180 minutes. GA has 5 one-mark and 5 two-mark questions. DA has 25 one-mark and 30 two-mark questions. A wrong MCQ loses one-third of its marks. MSQs use exact-set scoring, and MSQs and NATs have zero penalty. Skip any question for zero.

| Format | 2024 | 2025 | 2026 | Reference mock |
|---|---:|---:|---:|---:|
| MCQ | 37 | 35 | 33 | 35 |
| MSQ | 12 | 18 | 14 | 15 |
| NAT | 16 | 12 | 18 | 15 |

| Subject | 2024 marks | 2025 marks | 2026 marks | Historical mean | Reference mock | Mock 1 |
|---|---:|---:|---:|---:|---:|---:|
| Probability and Statistics | 15 | 19 | 21 | 18.3 | 18 | 18 |
| Programming and DSA | 20 | 14 | 14 | 16 | 16 | 16 |
| Machine Learning | 15 | 14 | 14 | 14.3 | 14 | 14 |
| Databases and Warehousing | 7 | 11 | 18 | 12 | 12 | 14 |
| Linear Algebra | 10 | 12 | 8 | 10 | 10 | 10 |
| AI | 10 | 6 | 8 | 8 | 8 | 7 |
| Calculus and Optimization | 8 | 9 | 2 | 6.3 | 7 | 6 |
| **DA total** | **85** | **85** | **85** | **85** | **85** | **85** |

Subject attribution is by primary skill and can differ on cross-topic items. Use the historical variation to plan the series. Mock 1 uses the 2026 response-format mix and the agreed database-heavy subject allocation.

## Score the thinking

Give at least three independent solvers a packet containing only the question, options, marks and response format. Ask them to try a direct solve, elimination, substitution and back-substitution from the choices where applicable. Keep the intended solution, key, intended difficulty and source labels out of their context. Record failed and shortcut attempts. An adjudicator checks each route against the stem before inspecting the key. Use the valid route with the fewest substantive steps. Where routes take equal steps, use the lower difficulty. Record the decisive step and what the learner had to notice.

A D4 route requires discovering a representation or reduction that the stem does not suggest and that a routine route cannot avoid. Retrieval flags familiar templates and shortcuts. Absence from the three reference papers is evidence about originality and has no automatic effect on difficulty. Use student data to calibrate time and how often a prepared learner actually finds the route.

| Level | Decisive work |
|---|---|
| D1 Foundational | Recall a definition or recognize a direct consequence |
| D2 Application | Choose and execute a standard procedure on a new input |
| D3 Reasoning | Derive a result, reason from structure, combine ideas or construct a counterexample |
| D4 Insight | Discover a non-obvious representation or solution route |

## Compare the paper with GATE DA

Keep the shortest valid route for checking each question. A familiar route can take several minutes and an insight can save time. Record the decisive idea, the amount of work and whether structure drives the solution separately. The paper review reports D3–D4 and D4 counts for diagnosis. The old minima of 21 and five encouraged extra steps even when prepared solvers used familiar methods on both sources.

Have two independent reviewers each rate a shuffled, source-hidden packet containing all 55 DA questions and the same sample of past DA questions. Use the [sampling and workload instructions](../gate-da-eval/CHECKLIST.md). For each reviewer compare the D3–D4 share and the extended-work share across all DA questions and within each mark band. A gap of more than ten percentage points in either direction calls for a review of the decisive steps. This working tolerance is an authoring choice. Report the denominators and the sample exclusions alongside the differences.

Inspect quick wins, subject and format coverage, structural reasoning, traces, counterexamples and repeated solution paths. For example, when one-mark questions take too long, replace a second calculation with a direct consequence or ask for an intermediate value. When an option gives away an answer, improve the distractor and solve the edited question again. Check diagrams in the original paper before excluding an item.

Measure time with a prepared learner. The design target is a 150–160 minute first pass in a 180-minute sitting, leaving 20–30 minutes for review. Record skips, interruptions and prior exposure. Compare the longest questions and accuracy on matched controls. AI workload ratings describe the question mix. Only a timed sitting measures human pace.

Record one primary archetype per question. Use a secondary tag when it adds useful diagnostics.

| Archetype | What the learner must do | Example |
|---|---|---|
| Conceptual discrimination | Separate similar concepts or interpretations | 2026 Q37 |
| Direct application | Select and use a taught technique | 2025 Q31 |
| Structural reasoning | Use an invariant, symmetry or algebraic structure | 2024 Q35 |
| Theorem and counterexample | Justify a general claim or break it with a valid example | 2025 Q52 |
| Mathematical modelling | Build the sample space, state or recurrence from the story | 2024 Q36 |
| Execution tracing | Predict the output of code, an algorithm or a query | 2026 Q50 |
| Representation translation | Move between equations, geometry, logic or data representations | 2025 Q55 |
| Synthesis | Combine ideas to solve a changed or unfamiliar problem | 2026 Q64 |

### Subject skill targets

| Skill area | Foundation | Deep competence |
|---|---|---|
| General Aptitude | Comprehend prose and operate on numbers | Infer from constraints, check a claim against evidence, translate a diagram or table |
| Probability | Compute probabilities and distribution moments | Construct sample spaces and stochastic states, condition correctly and reason about dependence |
| Statistics | Recognize estimators and standard tests | Derive or interpret sampling properties and check test assumptions |
| Linear Algebra | Compute rank, traces, determinants and decompositions | Use subspaces, invariants and the geometry of quadratic forms |
| Calculus | Differentiate, evaluate limits and locate extrema | Derive global consequences from local information, inequalities or counterexamples |
| Programming | Read Python syntax and standard operations | Track identity, mutation, scope, recursion and state |
| Data Structures | Know operations and costs | Apply an invariant, reconstruct a structure and examine boundary cases |
| Algorithms | Trace a standard algorithm | Derive a recurrence or show why an algorithm is correct under stated conditions |
| Databases | Read SQL, schemas, dependencies and storage layouts | Compare unfamiliar queries, reason about grain, infer constraints and prove or refute equivalence |
| Machine Learning | Recognize models and objectives | Derive a decision rule, choose a validation or loss design, and reason about model assumptions |
| AI | Recognize search, logic and inference procedures | Explain search guarantees, entailment, independence and inference under changed conditions |

## Check an item before scoring it

Record each check as yes, no or unresolved, with evidence for each answer. Any yes blocks the item. An unresolved check keeps the item in review.

| Defect | Evidence |
|---|---|
| Wrong answer key | A valid independent solution gives a result outside the key or a different complete option set. |
| Ambiguity | Two defensible readings of the stem produce different answers. |
| Missing assumption | Varying an unstated assumption or boundary condition changes the answer or whether it exists. |
| Out-of-syllabus prerequisite | The shortest viable solution needs a prerequisite beyond the syllabus. |
| Multiple correct MCQ options | An independent check can establish two or more choices as correct. |
| Unjustified numerical range | A justified acceptance interval differs from the declared range, or no valid interval has been established. An unchecked interval remains unresolved. |
| Invalid option format | A choice item has missing, duplicate or empty options, or a numerical item supplies answer choices. |

Check all MCQ and MSQ options from the stem. For NAT, verify the numerical result and the justified acceptance interval. Plant each defect in otherwise sound questions and report the detection rate for each defect together with its denominator. Score false alarms on the sound controls.

## Score the remaining item dimensions out of 75

Give each criterion a rating from 0 to 4. Its contribution is weight multiplied by rating divided by four. Keep missing evidence pending. Correctness is a gate and has no points. Estimate difficulty from the shortest validated route. Assess time from student data.

| Criterion | Weight | Evidence to record |
|---|---:|---|
| Conceptual value | 20 | Topic lookup, misconception and wrong-answer mechanisms |
| Reasoning authenticity | 15 | Decisive step and retrieved past-paper examples |
| Difficulty calibration | 15 | Blind route and fit to the allocated marks |
| Question construction | 15 | Wording worth 10 and distractors worth 5 for choice items. Wording receives all 15 for NAT. Response format is a separate code check. |
| Originality | 10 | Closest retrieved past-paper and previous-mock examples, with the material difference |

### Conceptual value

Record which error generates each wrong MCQ or MSQ option. An MSQ label should explain an incorrect option individually even when the final response is a set. For NAT, name a specific wrong value and the calculation or misconception that produces it. Use a reviewed mapping from shared topic names to past-paper question IDs for the frequency lookup. The fine-grained annotation text is unsuitable as a frequency key because all 164 scored descriptions are distinct. In this pilot, one or zero occurrences in the three-paper set caps the rating at 2 for mapped topics. An unmapped topic stays pending. Report that cap as a choice about this reference sample. Compare ratings within difficulty bands.

| Rating | Anchor |
|---:|---|
| 4 | Correct reasoning distinguishes understanding from a named common misconception. At least two choice distractors follow from distinct named errors, or one plausible NAT value follows from a named misconception. |
| 3 | A named misconception leads to a wrong answer. The other errors are generic slips or arbitrary choices. |
| 2 | The item tests the concept, but a wrong response chiefly shows that the learner could not recall or apply a rule. |
| 1 | Arithmetic, repeated algebra or rote manipulation dominates the answer. |
| 0 | A shortcut bypasses the concept, or no tested syllabus concept can be identified. |

### Reasoning authenticity

Name the decisive step in a short phrase. Cite only examples in the retrieved reference set. The reasoning demand should resemble the past papers. The context and question setup should be fresh.

| Rating | Anchor |
|---:|---|
| 4 | At least two retrieved past questions require the same decisive step in the same topic. Timed learner evidence shows feasibility by hand or with the exam calculator. |
| 3 | One retrieved question needs the same step, or it appears in a different topic. |
| 2 | The topic fits GATE, but the decisive step has no demonstrated counterpart. A rating above 2 requires a retrieved citation. |
| 1 | The dominant work belongs to a different style of assessment, such as writing a proof or using an act of syntax recall unrelated to the target skill. |
| 0 | The route requires tools, an answer format or knowledge unavailable in the exam. |

### Difficulty, wording, distractors and originality

Use these anchors alongside the correctness gate. They rate how well a usable item is constructed.

| Rating | Difficulty and marks | Wording | Distractors | Originality |
|---:|---|---|---|---|
| 4 | D1 at one mark, D2 at either mark value, or D3/D4 at two marks | Stem, symbols and task read cleanly on the first pass | Each wrong option follows from a plausible error and at least two lead from distinct errors | Retrieved examples test a similar skill, and the new setup requires a materially different decision |
| 3 | D1 at two marks or D3 at one mark | Minor edit would improve reading without changing the mathematical model | Several options are credible, with one weak or redundant choice | Familiar skill in a genuinely changed situation |
| 2 | Difficulty appears inconsistent across independently validated routes and requires closer adjudication | The stem is answerable but has avoidable notation or reading burden | One plausible diagnostic option, with the rest generic | Familiar construction with a change in representation or constraint |
| 1 | D4 at one mark | Distracting wording or presentation consumes much of the work | Wrong options are chiefly obvious fillers | Near-duplicate with cosmetic changes |
| 0 | An exam-feasible solution cannot be established | Required interpretation cannot be determined | The options let the learner bypass the tested reasoning | Same stem or solution template with values or names swapped |

No hand rating is applied to the marks-fit column in the pilot. Code derives 4, 3 or 1 from the validated level and marks. Unresolved route disagreements keep the level pending. The wording and distractor ratings still require evidence from the item review.

## Evaluate the whole paper in code

Report verified and unresolved keys, each rejection check, syllabus coverage by marks, level and archetype distributions, repeated solution signatures, format, and observed first-pass time. Compare distributions with the same annotations and disclose their coverage. The historical weighted paper score remains in earlier reports. The new pipeline produces a deterministic readiness verdict with its evidence and no separate paper judge.

Before using a structural-reasoning gap to dictate the next form, have two reviewers label all 55 mock DA items and a sample across the three reference years using the same anchors. Hide source and previous labels where practical. Report the two-by-two structural/nonstructural counts, raw agreement and Cohen’s kappa for the mock and the reference sample separately. Adjudicate disagreements and rerun the comparison. Human timing and the label-agreement study remain separate from software validation.

## Diagnose the learner separately

Choose a diagnosis from the first attempt and working, then use a fresh item to check the proposed repair. Use **Cause uncertain** when the evidence does not distinguish explanations. Track untaught content separately from errors on covered topics.

| Diagnosis | Evidence | Repair |
|---|---|---|
| Knowledge gap | Needed definition or technique is unavailable | Teach it and check a simple fresh case |
| Conceptual misconception | Learner applies a specific incorrect belief | Contrast an example and counterexample |
| Representation failure | Learner cannot map the stem to suitable objects or states | Practise formulating small cases |
| Strategy failure | Relevant facts are known but the learner cannot connect them | Compare solution routes and give a changed problem |
| Execution failure | Setup is sound but a calculation or trace fails | Drill the exact step and add an independent check |
| Assumption failure | Condition, convention or edge case was missed | Test the missing condition with a counterexample |
| Time-management failure | Viable solution did not finish under the clock | Set a time rule and do a timed drill |
| Confidence failure | Confidence and evidence diverged, affecting an attempt decision | Practise calibration and an explicit attempt rule |

Organize banks around **concept × reasoning archetype × difficulty**. Rotate topics and archetypes so the curriculum develops multiple ways to use the same idea.
