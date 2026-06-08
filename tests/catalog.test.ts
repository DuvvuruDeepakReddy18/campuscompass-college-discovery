import assert from "node:assert/strict";
import test from "node:test";
import { seedColleges } from "../src/lib/seed-data";

test("catalog records expose verified source metadata", () => {
  assert.ok(seedColleges.length >= 12);

  for (const college of seedColleges) {
    assert.ok(college.dataVerifiedAt, `${college.id} is missing a verification date`);
    assert.ok(college.dataNotes.includes("NIRF 2025"), `${college.id} should name the NIRF source`);
    assert.ok(college.dataSourceUrls.length >= 2, `${college.id} should include official sources`);
    assert.ok(
      college.dataSourceUrls.some((url) => url.includes("nirfindia.org")),
      `${college.id} should include the official NIRF URL`
    );
  }

  const iiitHyderabad = seedColleges.find((college) => college.id === "iiit-hyderabad");
  assert.equal(iiitHyderabad?.nirfRank, 38);
});
