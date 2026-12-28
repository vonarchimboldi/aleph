## GATE DA mock release policy

For every new form starting at Mock 6, run the [paper rubric](../reports/gate-da-mock-rubric.md) before registering a forecast. Use the same revision for the review, both scoring tables, forecast and deployment. The approved revision includes the prompts, choices, answer ranges, explanations, topic blueprint and marks. The 65-question, 100-mark form lasts 180 minutes. Keep the learner's marks and all reviewer credentials out of Git and CI output.

## Calibrating each new GATE DA paper

Repeat this process on every mock. Keep all records, reviewer aliases and draft reviewer copies outside the served tree. Use a directory with restricted access. The package generated here is for a prepared reviewer seeing the questions for the first time. Reserve the learner's scored attempt for the released paper.

### Draft and check the decisions

1. Start from the subject, mark and response-format blueprint. For each two-mark item, pick a past question and write down the first decision a student needs to make to earn the marks. Preserve the decision and change the situation. Include first-pass-friendly questions as well as questions worth returning to.
2. Export the blind packet. Three solvers independently try the visible choices, a small admissible input, symmetry, option bounds and the direct solution. If a shortcut bypasses the tested skill, replace the distractors or change the task. Document shortcuts that actually demonstrate mastery. Check every option truth value and every numerical endpoint separately. Re-export after edits. Keep prior solves only where the fingerprint is identical.
3. Put a random sample from each reference year and all 55 technical questions in one unlabeled packet. Have two reviewers use the same examples and marking conventions on both sources. Record agreement and investigate disagreements before accepting difficulty claims. A reference label is a draft judgment. A route rating belongs to a specific student preparation level. Apply the existing publication checks to the resulting shortest valid routes.

### Compare workload before rewriting

Use a second sample for the final check. Draw nine one-mark and eleven two-mark questions per year, excluding universal-credit items. Keep the original formulas, figures and choices readable. Hide the source, the solution and the intended level. Record any omissions and the usable denominator for each band. Each of the two reviewers rates both sources in the shuffled packet. Track recognition or one substitution, routine work, and extended work separately from the level. Compare the proportion of short items too, since a section with few quick wins can run long.

Flag differences above ten percentage points in D3–D4 or extended work, for each reviewer overall and separately by marks. This is an authoring tolerance. Inspect the actual solution steps where the paper diverges, shorten stacked tasks and replace any item with an unintended shortcut. Preserve a mix of routine and challenging tasks. Record the two-by-two counts, raw agreement and kappa on both sources. Repeat the blind review after changes and retain the exact revision with the ratings. Use human timing to check the effect on a prepared learner.

Save each reviewer’s ratings in the [private comparison record](RELEASE.md). Define short as recognition or one substitution, standard as a routine computation or trace, and long as several decisions, extended computation or case analysis. Mark structural when a logical relationship, counterexample, symmetry or invariant settles the question. Require the reviewer to name that step. Resolve disagreements about missing content and valid routes before interpreting the counts. Retain each reviewer’s original ratings.

Run `node scripts/mock-review.mjs gate-da-mock-NN --audit private-review.json`. Read the question counts and denominators for each reviewer by mark value. A mark value of zero denotes the whole DA section. Check the workload observations even when the difficulty comparison passes. Document the reason for keeping each flagged difference in the review report.

### Measure transfer and time

Generate the reviewer copy and the mentor's worksheet separately. Replace NN with the form number. The HTML works offline in a browser with JavaScript enabled. The reviewer copy has no key, explanations or Aleph submission. The clock counts time through interruptions. It records the first decision to answer or skip each item. The learner exam still permits returns and checking.

```sh
node scripts/mock-calibration.mjs gate-da-mock-NN --reviewer > reviewer.html
node scripts/mock-calibration.mjs gate-da-mock-NN --anchors > anchors.json
```

The worksheet suggests a distinct prior question for each technical item where possible. Inspect the actual official PDF, including graphics. Look for the same subject, marks, response format and decisive step. The worksheet uses words only to rank possible matches. Drop topic mismatches and familiar controls. Mark matches **before** looking at results. Choose an unseen past-paper block for the same reviewer under equivalent conditions. Alternate block order across reviewers to reduce order effects. Record sign of shortcuts, wrong approaches and skipped questions while reconstructing the work.

Download the first-pass record. For the control block, keep a JSON object with the same `revisionId` and `reviewer`, plus an `items` array. Each entry includes the matching draft question number, historical reference ID, observed time in seconds, response and prior exposure. Use a letter array for choices, a decimal string for a numerical response and null for a skip. Example of the record shape (fabricated for illustration):

```json
{"revisionId":"copy the candidate revision","reviewer":"sample","items":[
  {"number":11,"reference":"DA-2024-Q11","seconds":78,"seenBefore":false,"response":["B"]}
]}
```

```sh
node scripts/mock-calibration.mjs gate-da-mock-NN --compare first-pass.json controls.json
```

Omit the last filename to inspect one pass alone. Check the revision, preparation, finish, hints, interruptions, blanks and slowest items with the reviewer. Compare seconds, accuracy among attempts and skips on the *same pairs*, separately by mark value. Compare the steps before attributing any gap to difficulty. If both speed and accuracy favour the mock on a repeated topic, reopen the offending options and test an alternate form. If the only gap is an author's label, adjudicate the route. A small matched set can flag a defect and cannot establish a mark-to-rank conversion.

Record timing evidence only after the reviewer has confirmed it, and rerun the release checklist. Keep controls, feedback and timing private. A timing record from an old revision, a forecast simulation or a browser smoke test cannot document the new paper's first pass.

## Release steps

1. Add the sitting, worked key, mentor routes, scoring table and a catalog draft with its canonical href. Leave publication fields absent. Run `node scripts/mock-review.mjs gate-da-mock-06 --audit` for coverage and the revision ID. Replace 06 in these commands with the candidate number.
2. Run `node scripts/mock-review.mjs gate-da-mock-06 --packet > /tmp/solve-06.json`. Give that file alone to three independent solvers. Keep the key, worked reasoning, draft levels and prior marks private. Have an adjudicator establish valid routes and the shortest route per item before comparing with the key. Review all MCQ/MSQ options and the exact NAT interval. Resolve ambiguity, omissions, syllabus issues, shortcuts and repeated routes. Record one prepared learner's timed first pass, blanks, bottlenecks and evidence. The first-pass design target is 150–160 minutes.
3. Keep the adjudicated JSON outside the served site. Follow [the evidence contract](RELEASE.md). Run `node scripts/mock-review.mjs gate-da-mock-06 --require /path/to/review.json`. Only an accepted blind-v1 paper with 65 verified answers can proceed.
4. With `ALEPH_MOCK_REVIEW` set to the path of that review, run `node scripts/prepare-mock-release.mjs gate-da-mock-06` and repeat with `--check`. Preparation runs the gate before it accesses the publisher credential. The signed mentor request freezes the private estimate before the sitting. The catalog receives the revision, receipt time and compact review record. A changed revision needs matching evidence and a new freeze before publication. Preserve prior forecasts. Never backfill a forecast after a result.
5. Run `node scripts/mock-release-checks.mjs --catalog` on the release and `node scripts/mock-release-checks.mjs --live gate-da-mock-06` on production. Verify the browser key against the registered Aleph receipt service including penalties, omissions, option combinations and NAT endpoints. Verify the deployed form bytes, registration and production marking digest without starting a sitting. Resolve any mismatch before announcing readiness.
6. Once the first eligible timed attempt arrives, compare it with the forecast for that revision. Do not calibrate against answer-sheet imports or retries. Report the raw-mark projection, central range and sample size in the private reviewer view.

Mock 5 was already live when this requirement was adopted. Its dated corrective audit records a revision verdict and incomplete evidence. Never use its exception to release a new candidate.
