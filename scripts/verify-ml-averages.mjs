import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {check, experiments, scaleToRange, weightedMean} from "../review-round2/ml-checks/averages-bank.mjs";

assert.equal(weightedMean([2, 8], [90, 10]), 2.6);
assert.equal(weightedMean([2, 8], [1, 3]), weightedMean([2, 8], [2, 6]));
assert(weightedMean([2, 8], [2, 8]) > weightedMean([2, 8], [2, 6]));
assert.throws(() => weightedMean([2, 8], [0, 0]), RangeError);
assert.equal(scaleToRange(20, 10, 30), 0.5);
assert.equal(scaleToRange(20, 10, 50), 0.25);
assert.equal(scaleToRange(50, 10, 30), 2);

const byId = Object.fromEntries(experiments.map(item => [item.id, item]));
const displays = (id, value) => byId[id].run(value).rows.map(row => row.display);
assert.deepEqual(displays("add-row"), ["8 min", "7 min"]);
assert.deepEqual(displays("add-row", 8), ["8 min", "8 min"]);
assert.deepEqual(displays("group-size", 50), ["5 min", "5 min"]);
assert.deepEqual(displays("normalize-weights"), ["6.5 min", "6.5 min"]);
assert.deepEqual(displays("change-denominator", 10), ["60%", "30%"]);
assert.deepEqual(displays("percent-change"), ["20%", "10%"]);
assert.match(byId["percent-change"].run().math, /10 percentage points.*50%/);
assert.deepEqual(displays("reference-range"), ["0.5", "0.25"]);

assert.equal(experiments.length, 6);
assert.equal(check.length, 6);
assert.equal(new Set([...experiments, ...check].map(item => item.id)).size, 12);
assert.deepEqual(check.map(item => item.choices[item.correct]), [
  String((3 * 6 + 10) / 4), `${100 * (9 + 45) / (10 + 90)}%`,
  "It rises from 5 to 6.5.", `${100 * (50 - 40) / 40}%`,
  "The 20-alert threshold has higher precision and the same recall.", String(125 / 100)
]);
for (const item of check) assert(experiments.some(experiment => experiment.skill === item.skill), item.id);
const tracker = await readFile(new URL("../material-tracker.mjs", import.meta.url), "utf8");
assert(tracker.includes('href="/review-round2/ml-checks/averages.html"'));
console.log("Verified six ML review experiments, six independent check answers, and the Aleph link.");
