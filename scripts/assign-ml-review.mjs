import assert from "node:assert/strict";
import fs from "node:fs";
import {mintStudyAdminToken} from "./study-admin.mjs";

const origin = "https://aleph-alpha.io";
const learner = "user-priyanka";
const assignment = {
  materialId: "ml-generalization-review-01",
  title: "ML review · Overfitting and cross-validation",
  subject: "Machine learning",
  href: "/review-round2/ml-checks/index.html",
  dueDate: "2026-12-09",
  minutes: 12
};

if (!process.argv.includes("--apply")) {
  console.log(JSON.stringify(assignment, null, 2));
} else {
  const page = await fetch(origin+assignment.href, {signal: AbortSignal.timeout(25000)});
  assert(page.ok && (await page.text()).includes("How do you know a model will generalize?"),
    "Publish the quiz before assigning it.");
  for (const name of ["quiz.mjs", "bank.mjs"]) {
    const asset = await fetch(new URL(name, origin+assignment.href), {signal: AbortSignal.timeout(25000)});
    assert(asset.ok && /javascript/.test(asset.headers.get("content-type") ?? ""), "Missing quiz script "+name);
  }
  const tracker = origin+"/api/material-tracker?learner="+learner;
  async function request(data) {
    const response = await fetch(tracker, {
      signal: AbortSignal.timeout(25000),
      ...(data ? {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)} : {})
    });
    const result = await response.json();
    if (!response.ok) throw new Error("Aleph material tracker request failed ("+response.status+").");
    return result;
  }
  const prior = await request();
  assert(prior.today <= assignment.dueDate, "Review the quiz date before assigning it in the past.");
  if (!prior.assignments.some(item=>item.materialId===assignment.materialId)) {
    const key = process.env.ALEPH_REVIEW_KEY || "/Users/abhinav/.local/share/aleph/review-publisher-private.pem";
    const adminToken = mintStudyAdminToken(fs.readFileSync(key),learner);
    await request({learner,action:"assign",expectedRevision:prior.revision,adminToken,
      reason:"Mentor requested a short conceptual review of the first two ML sessions.",...assignment});
  }
  const latest = await request();
  const item = latest.assignments.find(row=>row.materialId===assignment.materialId);
  assert.equal(item?.dueDate,assignment.dueDate);
  assert.equal(item.href,assignment.href);
  assert(latest.study?.plans.find(plan=>plan.day===assignment.dueDate)?.assignments.some(row=>row.id===item.id),
    "The quiz is assigned but the dated study plan did not show it.");
  for (const old of prior.assignments) {
    const current=latest.assignments.find(row=>row.id===old.id);
    assert.equal(current?.dueDate,old.dueDate);
    assert.equal(current?.completedAt,old.completedAt);
  }
  console.log("Verified quiz in Priyanka's "+assignment.dueDate+" Aleph plan.");
}
