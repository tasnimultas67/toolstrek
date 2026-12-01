"use client";

import { useEffect, useMemo } from "react";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import toolsData from "@/lib/toolsData.json";
import { useRecentTools } from "@/hooks/useRecentTools";

export default function StudioPage({
  title,
  category,
  href,
  children,
}) {
  const { addRecentTool } = useRecentTools();
  const tool = useMemo(
    () =>
      toolsData.find((item) => item.link === href) || {
        title,
        link: href,
        icon: "Sparkles",
        categories: [category],
      },
    [href, title, category],
  );

  useEffect(() => {
    addRecentTool(tool);
  }, [addRecentTool, tool]);

  return (
    <ToolPageShell widthClassName="max-w-7xl">
      <main className="space-y-6 pb-10 text-slate-800 dark:text-slate-100">
        {children}
      </main>
    </ToolPageShell>
  );
}
