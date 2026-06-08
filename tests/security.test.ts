import assert from "node:assert/strict";
import test from "node:test";
import { checkRateLimit, resetRateLimits } from "../src/lib/rate-limit";

test("rate limiter blocks repeated writes inside the same window", () => {
  resetRateLimits();

  const first = checkRateLimit("auth:1.2.3.4", { limit: 2, windowMs: 60_000 });
  const second = checkRateLimit("auth:1.2.3.4", { limit: 2, windowMs: 60_000 });
  const third = checkRateLimit("auth:1.2.3.4", { limit: 2, windowMs: 60_000 });

  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  assert.equal(third.ok, false);
  assert.equal(third.retryAfterSeconds > 0, true);
});
