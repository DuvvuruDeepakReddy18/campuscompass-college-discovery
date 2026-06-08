import assert from "node:assert/strict";
import test from "node:test";
import {
  createSessionRecord,
  createUserRecord,
  findUserByEmail,
  getSavedColleges,
  getUserBySession,
  toggleSavedCollege
} from "../src/lib/data";

test("admin users are persisted with an admin role", async () => {
  const user = await createUserRecord(
    `Admin User ${Date.now()}`,
    `admin-${Date.now()}@example.com`,
    "hashed-password",
    "admin"
  );
  const stored = await findUserByEmail(user.email);

  assert.equal(user.role, "admin");
  assert.equal(stored?.role, "admin");
});

test("sessions and saved colleges work through the data layer", async () => {
  const user = await createUserRecord(
    `Saved User ${Date.now()}`,
    `saved-${Date.now()}@example.com`,
    "hashed-password"
  );
  const session = await createSessionRecord(user.id);
  const sessionUser = await getUserBySession(session.id);
  const saved = await toggleSavedCollege(user.id, "iiit-hyderabad");
  const savedColleges = await getSavedColleges(user.id);

  assert.equal(sessionUser?.id, user.id);
  assert.equal(saved.saved, true);
  assert.ok(savedColleges.some((college) => college.id === "iiit-hyderabad"));
});
