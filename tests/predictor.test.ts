import assert from "node:assert/strict";
import test from "node:test";
import { predictColleges } from "../src/lib/data";

test("predictColleges returns explainable ranked matches", async () => {
  const matches = await predictColleges({
    exam: "JEE Main",
    program: "Computer Science",
    rank: 1200
  });

  assert.ok(matches.length > 0);
  assert.equal(matches[0].id, "iiit-hyderabad");
  assert.equal(matches[0].confidence, "Reach");
  assert.equal(matches[0].rankDelta, -50);
  assert.ok(matches[0].fitScore > 0);
  assert.ok(matches[0].scoreBreakdown.rank > 0);
  assert.ok(matches[0].scoreBreakdown.institute > 0);
  assert.ok(matches[0].riskFactors.length > 0);
  assert.match(matches[0].explanation, /closing rank/i);
  assert.match(matches[0].explanation, /placement|NIRF/i);
});
