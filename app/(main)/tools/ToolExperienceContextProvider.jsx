"use client";

import { useEffect } from "react";
import ToolExperienceContext from "./ToolExperienceContext";
import { trackToolEvent } from "@/lib/trackToolEvent";

export default function ToolExperienceContextProvider({ children, toolSlug }) {
  useEffect(() => {
    if (!toolSlug) return undefined;

    trackToolEvent("tool_opened", { toolSlug });

    const handleRuntimeError = () => {
      trackToolEvent("tool_error", { toolSlug });
    };
    const handleExportClick = (event) => {
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest("button, a, [role='button']");
      if (!control) return;

      const label = [
        control.getAttribute("aria-label"),
        control.getAttribute("title"),
        control.textContent,
      ]
        .filter(Boolean)
        .join(" ");
      if (/\b(download|export)\b/iu.test(label)) {
        trackToolEvent("tool_export_clicked", { toolSlug });
      }
    };

    window.addEventListener("error", handleRuntimeError);
    window.addEventListener("unhandledrejection", handleRuntimeError);
    document.addEventListener("click", handleExportClick, true);

    return () => {
      window.removeEventListener("error", handleRuntimeError);
      window.removeEventListener("unhandledrejection", handleRuntimeError);
      document.removeEventListener("click", handleExportClick, true);
    };
  }, [toolSlug]);

  return (
    <ToolExperienceContext.Provider value>
      {children}
    </ToolExperienceContext.Provider>
  );
}
