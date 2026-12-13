import assert from "node:assert/strict";
import test from "node:test";
import { createToolAnalyticsEvent } from "../lib/toolAnalyticsEvent.js";

test("keeps only the allowlisted event and canonical tool slug", () => {
  assert.deepEqual(
    createToolAnalyticsEvent("tool_action_completed", {
      toolSlug: "barcode-generator",
      input: "private text",
      filename: "document.pdf",
      error: "sensitive error detail",
    }),
    {
      name: "tool_action_completed",
      properties: { tool_slug: "barcode-generator" },
    },
  );
});

test("rejects unknown events and invalid tool slugs", () => {
  assert.equal(
    createToolAnalyticsEvent("page_view", { toolSlug: "barcode-generator" }),
    null,
  );
  assert.equal(
    createToolAnalyticsEvent("tool_error", { toolSlug: "https://example.com" }),
    null,
  );
  assert.equal(createToolAnalyticsEvent("tool_opened", {}), null);
});
