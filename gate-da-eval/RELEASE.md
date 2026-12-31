# GATE DA mock approval

The [rubric](../reports/gate-da-mock-rubric.md) defines the judgments. The [publisher checklist](CHECKLIST.md) controls when those judgments are needed. A scoring-table match alone cannot validate a mathematical answer. Q60 on Mock 5 showed how a grader and an explanatory key can share the same mistake.

## Evidence to collect

Run `node scripts/mock-review.mjs gate-da-mock-06 --packet` to export the blind packet. Distribute only this export to at least three solvers working separately. Use the shortest valid solution after checking each submission against the visible stem. Save disagreements, invalid solutions with explanations, and the first pass of a prepared reviewer. Separate the solver identities from the adjudicator. The software can check identities and proof records. The publisher is responsible for genuine independence, verification of timing and the truth of the evidence.

Run `node scripts/mock-review.mjs gate-da-mock-06 --audit` to see the revision, graded response checks, rubric verdict, per-item unresolved evidence and paper findings. An unfinished audit may exit successfully. Use `--require private-review.json` for a decision that fails closed. The full record stays outside the repository.

| Private review field | Evidence |
|---|---|
| protocol, revisionId, adjudicator | blind-v1, the exact SHA-256 from the audit and an adjudicator identity |
| comparison | Exact revisionId and two independent reviewers using the [mixed past-paper packet](CHECKLIST.md). Include name and items for each reviewer. |
| timedTrial | participants, firstPassMinutes and evidence of preparation, timing, skipped items and slowest items |
| topicIndex | Map a normalized topic to reference question IDs in the 2024–26 index. Exclude items credited to everybody |
| items | One adjudicated record per question number, 1 through 65 |

For each comparison item record id (M-11 through M-65 or a reference ID such as DA-2025-Q37), level (D1 to D4), work (short, standard or long), structural (Boolean) and reason (the decisive step). Both reviewers must rate the same items. Include all technical items, at least 15 scorable references per year across 2024–26 with both mark values, and at least 20 per mark band overall. Preserve the sample and exclusions privately. The audit reports signed differences in rates as proportions, separately by reviewer and mark value. Reasoning and extended-work gaps above ten percentage points in either direction require revision. Quick questions and structural differences are reported for pacing and content review.

An item needs its number, topic, estimatedSeconds, computationalBurden, syllabus decision, defect checks, three blind routes, a verification and the evidence-backed ratings. Keep unresolved evidence explicit. Read the fields below alongside the linked evaluators.

- Include the current packet fingerprint on every [blind attempt](evaluators/blind.mjs). Record solver, answer, ordered steps, proof, level, archetype, solution signature and adjudicated validity. Give the reason for a failed route. A stale solve carries no credit.
- Bind [verification](evaluators/key.mjs) to the question fingerprint. Supply a separate mathematical derivation from an independent solver or an executable check. An MCQ or MSQ needs a truth value for each displayed choice. A NAT needs a computed number, justified pair of endpoints and a reason for the tolerance. Declare the syllabus status and evidence separately.
- For [each defect](evaluators/defects.mjs), record a Boolean decision and its justification. The [item rubric](evaluators/item.mjs) requires supported ratings, explanations of wrong choices or numerical traps, and comparisons with cited official and earlier items. Use the reviewed shortest route for difficulty. Record a solution signature so repeated strategies can be detected.
- The [whole-paper evaluator](evaluators/paper.mjs) checks format, subject spread, difficulty, route repetition, syllabus and time. Release requires acceptance, 65 independent key checks, complete adjudication and coverage, explicit ratings, and the prepared first-pass evidence. A measurement faster than the 150–160 minute target deserves investigation. A pass above 160 minutes blocks release.

## Mock 6 timed practice

The publisher approved timed practice for the reviewed Mock 6 form while its human first pass is pending. The catalog retains the rubric verdict of `revise`, records `mode: timed-practice` and `timingStatus: pending`, and leaves the measured minutes null. Approval is bound to the exact paper revision and private review digest. All other findings must be clear. A different revision or evidence digest requires standard acceptance and a prepared first pass.

## Mock 7 timed practice

On December 30, 2026 the publisher approved the reviewed Mock 7 revision for timed practice. Both AI reviewers found fewer quick two-mark questions on the mock than in the historical sample. The human first pass is pending. Keep the actual rubric verdict, timing status and null duration in the catalog. The approval is specific to this form and evidence digest.

## Production checks

The preparation command receives the evidence file through `ALEPH_MOCK_REVIEW`. The catalog stores only the result, timing, form revision and a digest of the evidence. The full forecast, learner evidence and per-question probabilities remain in the private ledger. A new sitting uses the form revision in its receipt. If scoring, worked solutions or skills change, repeat the audit and the forecast before deployment. The live check compares the catalog and actual files with the candidate and checks the grading-service digest. It does not submit a test attempt.

## Interpreting the reviewer forecast

The private reviewer estimates marks on the exact mock before publication. The exam projection asks how the same preparation would perform on three equally weighted historical subject, topic, mark and response-format mixes. Each uses the 55 DA rows in [the reference index](evaluators/reference.mjs) and ten aptitude MCQs worth 15 marks. The common aptitude component uses the broad subject estimate. Historical paper annotations were made by one reviewer. The calculation models the mix of questions and gives the usual marks to each slot. It does not simulate historical bonus decisions or the unknown difficulty of a future cohort.

Aleph uses first scored submissions, recent papers weighted more heavily. Skill evidence is shrunk toward subject and format estimates. Simulations account for attempt decisions, MCQ penalties and shared variation across a sitting. The model pools simulated marks across the three forms before taking percentiles. The dashboard recalculates the current GATE DA estimate when outcomes arrive. New pre-sitting records store the same-cutoff exam estimate alongside the mock forecast. Earlier forecasts remain as recorded. The calibration log compares only matching first timed attempts after the freeze.
