import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateGitHubWorthCents } from "../lib/githubWorth.js";

test("uses the reference follower, repository star, and contribution rates", () => {
  assert.equal(calculateGitHubWorthCents({ followers: 100, totalStars: 20, contributions: 300 }), 13_500);
});

test("treats missing, invalid, fractional, and negative counts safely", () => {
  assert.equal(calculateGitHubWorthCents({ followers: -5, totalStars: "invalid", contributions: 0.5 }), 13);
  assert.equal(calculateGitHubWorthCents({}), 0);
});
