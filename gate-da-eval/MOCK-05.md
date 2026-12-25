# Mock 5 corrective review

The published form was reviewed after the original launch. The current paper has 65 items, 100 marks and a 180-minute sitting. It has the intended subject totals, 35 MCQs, 15 MSQs and 15 integer NATs. The full blind rubric returns **revise**. A timed first pass, independent blind routes, adversarial checks, syllabus decisions and evidence for the item ratings remain open.

## Defect corrected

Q60 asked for the complete range producing five visits. The original choice B covered the first case while the worked solution identified a second case. The new option B contains the full set, with both equality cases. All products of the sitting use the corrected form. The answer position and the number of marks are preserved. The regression test restores the earlier choices in memory and checks that no original choice was complete.

## Verification

- Mathematical second pass over all 65 items in `scripts/check-mock-05-math.mjs`. This review had access to the authored form. It supplies a reproducible check against the declared key, with a revision pin. Sixteen items have executable derivations credited by the rubric. Forty-nine still require independent evidence.
- The server and browser checks cover all 65 registered keys, including 415 valid choice responses and 15 integer answers with interval boundaries. A synthetic attempt checks the score, receipt, restore and revision matching. No production answer sheet is used for testing.
- The corrected paper has its own registration before the first submitted attempt. The private forecast uses the same skill and mark assignment as the earlier publication. A prepared timing trial remains outstanding.
- The next form must receive a passing review before any forecast or publication. For the original revision Aleph retains the recorded score, omits Q60 from future preparation estimates and calculates a separate full-credit comparison. The prediction frozen against that first form is preserved. To collect blind evidence for it, follow the [release policy](RELEASE.md). Keep all individual reviewer files private.

Reproduce the current audit with `node scripts/mock-review.mjs gate-da-mock-05 --audit`. Use `node scripts/mock-release-checks.mjs --live gate-da-mock-05` for the production check.
