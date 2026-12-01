"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";
import { useContext } from "react";
import ToolExperienceContext from "@/app/(main)/tools/ToolExperienceContext";

export default function BackButton({ className, force = false }) {
  const hasSharedChrome = useContext(ToolExperienceContext);

  const handleBack = (e) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      window.history.back();
    }
  };

  if (hasSharedChrome && !force) {
    return <span className="tool-route-local-breadcrumb-marker" aria-hidden="true" />;
  }

  return (
    <button
      onClick={handleBack}
      className={className}
      type="button"
    >
      <ArrowLeft size={18} />
      Go Back
    </button>
  );
}
