const TOOL_EVENT_NAMES = new Set([
  "tool_opened",
  "tool_action_completed",
  "tool_export_clicked",
  "tool_error",
]);

const TOOL_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

/**
 * Build the only custom analytics payload the app permits. Tool inputs,
 * filenames, error text, and caller-supplied properties are intentionally
 * discarded.
 */
export function createToolAnalyticsEvent(name, props = {}) {
  if (!TOOL_EVENT_NAMES.has(name)) return null;

  const toolSlug = props?.toolSlug;
  if (typeof toolSlug !== "string" || !TOOL_SLUG_PATTERN.test(toolSlug)) {
    return null;
  }

  return {
    name,
    properties: { tool_slug: toolSlug },
  };
}
