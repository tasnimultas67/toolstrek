"use client";

import { track } from "@vercel/analytics";
import { createToolAnalyticsEvent } from "./toolAnalyticsEvent.js";

/**
 * Send a privacy-limited ToolsTrek event. Only a canonical tool slug is sent;
 * this wrapper never forwards arbitrary properties to the analytics vendor.
 */
export function trackToolEvent(name, props) {
  const event = createToolAnalyticsEvent(name, props);
  if (!event) return false;

  try {
    track(event.name, event.properties);
    return true;
  } catch {
    // Analytics is best effort and must never interrupt a tool operation.
    return false;
  }
}
