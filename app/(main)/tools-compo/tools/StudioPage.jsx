"use client";

import { useEffect, useMemo } from "react";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import BackButton from "@/components/BackButton";
import FavoriteButton from "@/components/FavoriteButton";
import toolsData from "@/lib/toolsData.json";
import { useRecentTools } from "@/hooks/useRecentTools";
import { Sparkles } from "lucide-react";

export default function StudioPage({
  title,
  description,
  category,
  href,
  icon: Icon,
  badge = "Advanced Studio",
  children,
}) {
  const { addRecentTool } = useRecentTools();
  const tool = useMemo(() => toolsData.find((item) => item.link === href) || {
    title,
    link: href,
    icon: "Sparkles",
    categories: [category],
  }, [href, title, category]);

  useEffect(() => {
    addRecentTool(tool);
  }, [addRecentTool, tool]);

  return (
    <ToolPageShell widthClassName="max-w-7xl">
      <main className="space-y-6 pb-10 text-slate-800 dark:text-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BackButton className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:border-purple-300 hover:text-purple-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-purple-300" />
            <span className="hidden h-4 w-px bg-slate-300 dark:bg-slate-700 sm:block" />
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span className="rounded-lg bg-purple-500/10 p-1.5 text-purple-700 dark:text-purple-300">
                {Icon ? <Icon className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              </span>
              {category} Studio
            </span>
          </div>
          <FavoriteButton tool={tool} />
        </div>

        <section className="relative overflow-hidden rounded-3xl border border-purple-200/80 bg-gradient-to-br from-purple-50/80 via-white to-indigo-50/70 p-6 shadow-sm dark:border-purple-900/40 dark:from-slate-900 dark:via-purple-950/20 dark:to-slate-950 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full bg-purple-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-3xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-purple-800 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" /> {badge}
              </span>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
                  {title}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
                  {description}
                </p>
              </div>
            </div>
            {Icon && (
              <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/80 bg-white/80 text-purple-700 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/80 dark:text-purple-300 sm:flex">
                <Icon className="h-8 w-8" />
              </div>
            )}
          </div>
        </section>

        {children}
      </main>
    </ToolPageShell>
  );
}
