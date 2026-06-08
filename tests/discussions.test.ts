import assert from "node:assert/strict";
import test from "node:test";
import {
  createDiscussionAnswer,
  createDiscussionQuestion,
  createUserRecord,
  getCollegeDiscussions
} from "../src/lib/data";

test("college discussions can be created, answered, and listed", async () => {
  const user = await createUserRecord(
    `Discussion User ${Date.now()}`,
    `discussion-${Date.now()}@example.com`,
    "hashed-password"
  );

  const question = await createDiscussionQuestion(user.id, {
    collegeId: "iiit-hyderabad",
    title: "How strong is AI research?",
    body: "I want to understand the research culture before applying."
  });
  const answer = await createDiscussionAnswer(user.id, question.id, {
    body: "The AI labs are active and project-heavy."
  });
  const discussions = await getCollegeDiscussions("iiit-hyderabad");

  assert.equal(question.authorName, user.name);
  assert.equal(answer.authorName, user.name);
  assert.ok(discussions.some((item) => item.id === question.id && item.answers.length === 1));
});
