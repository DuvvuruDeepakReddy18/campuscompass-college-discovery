import assert from "node:assert/strict";
import test from "node:test";
import { POST as importPost } from "../src/app/api/admin/import/route";
import { POST as predictorPost } from "../src/app/api/predictor/route";

test("predictor API rejects invalid rank payloads", async () => {
  const response = await predictorPost(
    new Request("http://localhost/api/predictor", {
      method: "POST",
      body: JSON.stringify({ exam: "JEE Main", rank: 0 })
    })
  );
  const payload = await response.json();

  assert.equal(response.status, 400);
  assert.match(payload.error, /rank/i);
});

test("admin import API requires an admin session or valid token", async () => {
  const response = await importPost(
    new Request("http://localhost/api/admin/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        csv: "name,city,state,type,overview,established,accreditation,annualFees,rating,medianPackage,highestPackage,placementRate,campusSize,exams,programs,facilities,topRecruiters\nDemo,Hyderabad,Telangana,Private,Demo college,2001,NAAC A,180000,4.2,8.5,24,82,45,JEE Main,Computer Science,Labs,TCS"
      })
    })
  );
  const payload = await response.json();

  assert.equal(response.status, 403);
  assert.match(payload.error, /admin/i);
});
