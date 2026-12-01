"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { Sparkles, Star } from "lucide-react";
import BackButton from "@/components/BackButton";
import { useFavorites } from "@/hooks/useFavorites";
import toolsData from "@/lib/toolsData.json";
import ToolExperienceContext from "./ToolExperienceContext";

const DAILY_PLANNER_PATH = "/tools/daily-planner";

export default function ToolRouteExperience({ children }) {
  const pathname = usePathname() || "/";
  const tool = useMemo(
    () => toolsData.find((item) => item.link === pathname),
    [pathname],
  );

  if (!tool || pathname === DAILY_PLANNER_PATH) {
    return <div className="tools-route-content">{children}</div>;
  }

  return <ToolRouteChrome tool={tool}>{children}</ToolRouteChrome>;
}

function ToolRouteChrome({ tool, children }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const category = tool.categories?.[0] || "Online Tool";
  const slug = tool.link.split("/").pop();
  const favorite = isFavorite(slug);

  return (
    <ToolExperienceContext.Provider value>
      <main className="tool-route-experience">
        <div className="tool-route-frame">
          <div className="tool-route-toolbar">
            <div className="flex min-w-0 flex-wrap items-center gap-3">
              <BackButton
                force
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white/90 px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:border-purple-300 hover:text-purple-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:text-purple-300"
              />
              <span className="hidden h-4 w-px bg-slate-300 dark:bg-slate-700 sm:block" />
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span className="rounded-lg bg-purple-500/10 p-1.5 text-purple-700 dark:text-purple-300">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="truncate">{category} Studio</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => toggleFavorite(tool)}
              aria-pressed={favorite}
              aria-label={
                favorite ? "Remove from favorites" : "Add to favorites"
              }
              className={`inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                favorite
                  ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                  : "border-slate-200 bg-white/90 text-slate-500 hover:border-amber-300 hover:text-amber-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:text-amber-300"
              }`}
            >
              <Star
                className="h-4 w-4"
                fill={favorite ? "currentColor" : "none"}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {favorite ? "Saved" : "Save tool"}
              </span>
            </button>
          </div>

          <header className="tool-route-hero">
            <span
              className="tool-route-hero-glow tool-route-hero-glow--top"
              aria-hidden="true"
            />
            <span
              className="tool-route-hero-glow tool-route-hero-glow--bottom"
              ria-hidden="true"
            />
            <div className="tool-route-hero-content">
              <div className="tool-route-hero-copy">
                <h1 className="tool-route-title">{tool.title}</h1>
                <p className="tool-route-description line-clamp-3">
                  {tool.description}
                </p>
              </div>
              <div className="tool-route-hero-icon" aria-hidden="true">
                <Sparkles className="h-8 w-8" />
              </div>
            </div>
          </header>

          <div className="tool-route-inner">{children}</div>
        </div>
      </main>
    </ToolExperienceContext.Provider>
  );
}
