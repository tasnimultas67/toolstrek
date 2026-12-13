"use client";

import { Star } from "lucide-react";
import BackButton from "@/components/BackButton";
import { useFavorites } from "@/hooks/useFavorites";

export default function ToolRouteExperience({ tool }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const slug = tool.link.split("/").pop();
  const favorite = isFavorite(slug);

  return (
    <div className="tool-route-toolbar">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <BackButton
          force
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white/90 px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:border-purple-300 hover:text-purple-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:text-purple-300"
        />
      </div>

      <button
        type="button"
        onClick={() => toggleFavorite(tool)}
        aria-pressed={favorite}
        aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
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
  );
}
