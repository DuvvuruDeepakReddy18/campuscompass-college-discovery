import assert from "node:assert/strict";
import test from "node:test";
import { parseCollegeCsv } from "../src/lib/import";

test("parseCollegeCsv parses pipe-separated array fields and numeric values", () => {
  const rows = parseCollegeCsv(`name,city,state,type,overview,established,accreditation,annualFees,rating,medianPackage,highestPackage,placementRate,campusSize,exams,programs,facilities,topRecruiters
Demo Institute,Hyderabad,Telangana,Private,Focused engineering college,2001,NAAC A,180000,4.2,8.5,24,82,45,JEE Main|TS EAMCET,Computer Science|AI,Labs|Hostels,Infosys|TCS`);

  assert.equal(rows.length, 1);
  assert.equal(rows[0].slug, "demo-institute");
  assert.equal(rows[0].annualFees, 180000);
  assert.deepEqual(rows[0].exams, ["JEE Main", "TS EAMCET"]);
  assert.deepEqual(rows[0].programs, ["Computer Science", "AI"]);
});
