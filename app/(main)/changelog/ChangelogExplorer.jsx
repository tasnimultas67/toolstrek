"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Github,
  RotateCcw,
  Search,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";

const TYPE_META = {
  major: {
    label: "Major",
    badge:
      "bg-violet-100 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300",
  },
  minor: {
    label: "Minor",
    badge:
      "bg-brandColor/10 text-brandColor dark:bg-emerald-400/10 dark:text-emerald-300",
  },
  patch: {
    label: "Patch",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-300/10 dark:text-amber-200",
  },
  update: {
    label: "Update",
    badge: "bg-sky-100 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
  },
};

const TAG_STYLES = {
  Added:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
  Improved:
    "bg-sky-100 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
  Design:
    "bg-violet-100 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300",
  Fixed:
    "bg-amber-100 text-amber-700 dark:bg-amber-300/10 dark:text-amber-200",
  Fixes:
    "bg-amber-100 text-amber-700 dark:bg-amber-300/10 dark:text-amber-200",
  Security:
    "bg-rose-100 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300",
};

const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

const formatDelta = (delta) => {
  if (delta == null) return null;
  if (delta === 0) return "No change";
  return `${delta > 0 ? "+" : ""}${formatNumber(delta)} tools`;
};

function MetricCard({ label, value, detail }) {
  return (
    <div className="rounded-2xl border border-gray-200/80 bg-gray-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold tracking-tight text-gray-900 dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">
        {detail}
      </p>
    </div>
  );
}

function ToolCard({ tool, tag }) {
  return (
    <Link
      href={tool.link}
      title={tool.description}
      className="group/tool flex h-full items-start justify-between gap-3 rounded-2xl border border-gray-200/80 bg-white/80 px-4 py-3.5 transition hover:-translate-y-0.5 hover:border-brandColor/35 hover:bg-brandColor/5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandColor dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-emerald-300/30 dark:hover:bg-emerald-300/5"
    >
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-semibold text-gray-900 dark:text-white">
            {tool.title}
          </span>
          {tag && (
            <span className="rounded-full bg-brandColor/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-brandColor dark:text-emerald-300">
              {tag}
            </span>
          )}
        </span>
        <span className="mt-1 flex flex-wrap gap-1.5">
          {tool.categories.slice(0, 2).map((category) => (
            <span
              key={category}
              className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600 dark:bg-white/10 dark:text-gray-300"
            >
              {category}
            </span>
          ))}
        </span>
        {tool.description && (
          <span className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
            {tool.description}
          </span>
        )}
      </span>
      <ArrowUpRight
        aria-hidden
        className="mt-0.5 size-4 shrink-0 text-gray-400 transition group-hover/tool:-translate-y-0.5 group-hover/tool:translate-x-0.5 group-hover/tool:text-brandColor dark:group-hover/tool:text-emerald-300"
      />
    </Link>
  );
}

function ToolGrid({ title, description, tools, tag }) {
  const [showAll, setShowAll] = useState(false);
  const hasOverflow = tools.length > 12;
  const visibleTools = showAll ? tools : tools.slice(0, 12);

  if (!tools.length) return null;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
            {title}
          </h4>
          {description && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {description}
            </p>
          )}
        </div>
        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
          {formatNumber(tools.length)} {tools.length === 1 ? "tool" : "tools"}
        </span>
      </div>

      <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {visibleTools.map((tool) => (
          <li key={tool.link}>
            <ToolCard tool={tool} tag={tag} />
          </li>
        ))}
      </ul>

      {hasOverflow && (
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/70 px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-brandColor/40 hover:text-brandColor focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandColor dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:text-emerald-300"
        >
          {showAll ? "Show fewer" : `Show all ${tools.length} tools`}
          <ChevronDown
            aria-hidden
            className={`size-3.5 transition-transform ${showAll ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </section>
  );
}

function HighlightCard({ highlight }) {
  const content = (
    <>
      <span className="flex items-center justify-between gap-3">
        <span
          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
            TAG_STYLES[highlight.tag] ??
            "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300"
          }`}
        >
          {highlight.tag}
        </span>
        {highlight.href && (
          <ArrowUpRight
            aria-hidden
            className="size-3.5 shrink-0 transition-transform group-hover/highlight:translate-x-0.5 group-hover/highlight:-translate-y-0.5"
          />
        )}
      </span>
      <span className="mt-2 block text-sm font-semibold text-gray-900 dark:text-white">
        {highlight.title}
      </span>
      <span className="mt-1.5 block text-xs leading-relaxed text-gray-600 dark:text-gray-400">
        {highlight.description}
      </span>
    </>
  );

  const className =
    "block rounded-2xl border border-gray-200/80 bg-gray-50/80 p-4 transition dark:border-white/10 dark:bg-white/[0.03]";

  if (!highlight.href) {
    return <div className={className}>{content}</div>;
  }

  return (
    <Link
      href={highlight.href}
      className={`${className} group/highlight hover:border-brandColor/35 hover:bg-brandColor/5 dark:hover:border-emerald-300/30 dark:hover:bg-emerald-300/5`}
    >
      {content}
    </Link>
  );
}

function ChangesSection({ entry }) {
  if (!entry.changes.length) return null;

  const groups = (
    <div className="space-y-5">
      {entry.changes.map((group) => (
        <section key={group.type}>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                TAG_STYLES[group.type] ??
                "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300"
              }`}
            >
              {group.type}
            </span>
            <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
              {group.items.length} {group.items.length === 1 ? "item" : "items"}
            </span>
          </div>
          <ul className="mt-2.5 space-y-2">
            {group.items.map((item, index) => (
              <li
                key={`${group.type}-${index}`}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-700 dark:text-gray-300"
              >
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brandColor dark:bg-emerald-300" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );

  if (entry.changeCount <= 8) {
    return (
      <section>
        <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
          What changed
        </h4>
        <div className="mt-3">{groups}</div>
      </section>
    );
  }

  return (
    <details className="group/changes overflow-hidden rounded-2xl border border-gray-200/80 bg-gray-50/60 dark:border-white/10 dark:bg-white/[0.025]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold text-gray-900 transition hover:bg-gray-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brandColor [&::-webkit-details-marker]:hidden dark:text-white dark:hover:bg-white/[0.04]">
        <span className="flex flex-wrap items-center gap-2">
          Detailed change log
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-gray-500 dark:bg-white/10 dark:text-gray-300">
            {entry.changeCount} items
          </span>
        </span>
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 text-gray-400 transition group-open/changes:rotate-180"
        />
      </summary>
      <div className="border-t border-gray-200/80 px-4 py-4 dark:border-white/10">
        {groups}
      </div>
    </details>
  );
}

function ReleaseCard({ entry }) {
  const typeMeta = TYPE_META[entry.type] ?? TYPE_META.update;
  const delta = formatDelta(entry.toolDelta);

  return (
    <li id={entry.anchor} className="relative scroll-mt-28">
      <details
        name="changelog-timeline"
        className="group overflow-hidden rounded-3xl border border-gray-200/80 bg-white/85 shadow-sm shadow-black/5 transition duration-300 hover:border-brandColor/30 hover:shadow-md open:border-brandColor/25 open:shadow-xl open:shadow-brandColor/5 dark:border-white/10 dark:bg-gray-900/70 dark:shadow-black/25 dark:hover:border-emerald-300/20 dark:open:border-emerald-300/25"
      >
        <summary className="list-none cursor-pointer px-5 py-5 transition-colors hover:bg-gray-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brandColor [&::-webkit-details-marker]:hidden sm:px-7 sm:py-6 dark:hover:bg-white/[0.025]">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                entry.version
                  ? "rounded-full bg-brandColor/10 px-3 py-1 text-xs font-semibold text-brandColor dark:text-emerald-300"
                  : "rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-400/10 dark:text-sky-300"
              }
            >
              {entry.version ?? "Dated update"}
            </span>
            {entry.isVersioned && (
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${typeMeta.badge}`}
              >
                {entry.typeLabel}
              </span>
            )}
            {entry.isLatest && (
              <span className="rounded-full bg-gray-900 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white dark:bg-white dark:text-gray-900">
                Latest
              </span>
            )}
            <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
              <CalendarDays aria-hidden className="size-3.5" />
              <time dateTime={entry.date}>{entry.dateLabel}</time>
            </span>
          </div>

          <div className="mt-4 flex items-start gap-4">
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold leading-snug tracking-tight text-gray-900 transition-colors group-open:text-brandColor dark:text-white dark:group-open:text-emerald-300 sm:text-xl">
                {entry.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400 group-open:hidden">
                {entry.summary}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-medium">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-2.5 py-1 text-gray-600 dark:border-white/10 dark:text-gray-300">
                  <Sparkles aria-hidden className="size-3 text-brandColor dark:text-emerald-300" />
                  Catalog {entry.toolCount == null ? entry.toolCountDisplay : formatNumber(entry.toolCount)}
                </span>
                {delta && (
                  <span
                    className={
                      entry.toolDelta > 0
                        ? "rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"
                        : entry.toolDelta < 0
                          ? "rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 dark:bg-rose-400/10 dark:text-rose-300"
                          : "rounded-full bg-gray-100 px-2.5 py-1 text-gray-500 dark:bg-white/10 dark:text-gray-400"
                    }
                  >
                    {delta}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-2.5 py-1 text-gray-600 dark:border-white/10 dark:text-gray-300">
                  <Wrench aria-hidden className="size-3 text-gray-400" />
                  {entry.addedTools.length} new {entry.addedTools.length === 1 ? "tool" : "tools"}
                </span>
                <span className="rounded-full border border-gray-200 px-2.5 py-1 text-gray-600 dark:border-white/10 dark:text-gray-300">
                  {formatNumber(entry.changeCount)} changes
                </span>
                <span className="rounded-full border border-gray-200 px-2.5 py-1 text-gray-600 dark:border-white/10 dark:text-gray-300">
                  {entry.categories.length} categories
                </span>
                <span className="text-brandColor dark:text-emerald-300">View details</span>
              </div>
            </div>

            <span
              aria-hidden
              className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-50 text-gray-500 transition duration-300 group-open:rotate-180 group-open:border-brandColor/25 group-open:bg-brandColor/10 group-open:text-brandColor dark:border-white/10 dark:bg-white/5 dark:text-gray-400 dark:group-open:text-emerald-300"
            >
              <ChevronDown className="size-4" />
            </span>
          </div>
        </summary>

        <div className="space-y-7 border-t border-gray-100 px-5 pb-6 pt-5 dark:border-white/10 sm:px-7 sm:pb-7">
          {entry.summary && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-500">
                Release overview
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-gray-700 dark:text-gray-300 sm:text-base">
                {entry.summary}
              </p>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Catalog snapshot"
              value={
                entry.toolCount == null
                  ? entry.toolCountDisplay
                  : `${formatNumber(entry.toolCount)} tools`
              }
              detail={
                delta
                  ? `${delta} vs the previous snapshot`
                  : entry.toolCountSource
              }
            />
            <MetricCard
              label="New tools"
              value={formatNumber(entry.addedTools.length)}
              detail={
                entry.addedTools.length
                  ? "Linked directly below"
                  : "No new tools in this release"
              }
            />
            <MetricCard
              label="Documented changes"
              value={formatNumber(entry.changeCount)}
              detail={`${entry.changes.length} ${
                entry.changes.length === 1 ? "change group" : "change groups"
              }`}
            />
            <MetricCard
              label="Release themes"
              value={formatNumber(entry.categories.length)}
              detail={entry.categories.slice(0, 3).join(", ") || "No categories recorded"}
            />
          </div>

          <ToolGrid
            title="Tools added in this release"
            description="Open any tool to try it."
            tools={entry.addedTools}
            tag="New"
          />

          <ToolGrid
            title={
              entry.addedTools.length
                ? "Also featured in this release"
                : "Tools featured in this release"
            }
            description="Tools touched by this release's highlights."
            tools={entry.relatedTools}
          />

          {entry.highlights.length > 0 && (
            <section>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
                  Highlights
                </h4>
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                  {entry.highlights.length}{" "}
                  {entry.highlights.length === 1 ? "highlight" : "highlights"}
                </span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {entry.highlights.map((highlight) => (
                  <HighlightCard key={`${highlight.tag}-${highlight.title}`} highlight={highlight} />
                ))}
              </div>
            </section>
          )}

          <ChangesSection entry={entry} />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 dark:border-white/10">
            {entry.githubUrl && (
              <a
                href={entry.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brandColor transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandColor dark:text-emerald-300"
              >
                <Github aria-hidden className="size-4" />
                View this release on GitHub
                <ArrowUpRight aria-hidden className="size-4" />
              </a>
            )}
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              Catalog source: {entry.toolCountSource}
            </span>
          </div>
        </div>
      </details>
    </li>
  );
}

export default function ChangelogExplorer({ entries }) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [activeType, setActiveType] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");

  const typeOptions = useMemo(() => {
    const counts = entries.reduce((result, entry) => {
      result[entry.type] = (result[entry.type] ?? 0) + 1;
      return result;
    }, {});
    return [
      { value: "All", label: "All types", count: entries.length },
      { value: "major", label: "Major", count: counts.major ?? 0 },
      { value: "minor", label: "Minor", count: counts.minor ?? 0 },
      { value: "patch", label: "Patch", count: counts.patch ?? 0 },
      { value: "update", label: "Updates", count: counts.update ?? 0 },
    ].filter((option) => option.value === "All" || option.count > 0);
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const tokens = deferredQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const result = entries.filter((entry) => {
      if (activeType !== "All" && entry.type !== activeType) return false;

      if (tokens.length) {
        return tokens.every((token) => entry.searchText.includes(token));
      }

      return true;
    });

    return sortOrder === "oldest" ? [...result].reverse() : result;
  }, [activeType, deferredQuery, entries, sortOrder]);

  const hasFilters = query.trim().length > 0 || activeType !== "All";

  const resetFilters = () => {
    setQuery("");
    setActiveType("All");
  };

  return (
    <section aria-labelledby="release-timeline-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
            Release timeline
          </p>
          <h2
            id="release-timeline-heading"
            className="mt-1 scroll-mt-28 text-2xl font-semibold tracking-tight text-gray-900 dark:text-white sm:text-3xl"
          >
            Every release, connected to its tools
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            Search versions, filter by release channel, and open any entry for
            the full notes, tool links, and source history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setSortOrder((order) => (order === "newest" ? "oldest" : "newest"))
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/80 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-brandColor/40 hover:text-brandColor focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandColor dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:text-emerald-300"
          >
            {sortOrder === "newest" ? (
              <ArrowDownWideNarrow aria-hidden className="size-3.5" />
            ) : (
              <ArrowUpNarrowWide aria-hidden className="size-3.5" />
            )}
            {sortOrder === "newest" ? "Newest first" : "Oldest first"}
          </button>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/80 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-brandColor/40 hover:text-brandColor focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandColor dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:text-emerald-300"
            >
              <RotateCcw aria-hidden className="size-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 rounded-3xl border border-gray-200/80 bg-white/85 p-4 shadow-sm shadow-black/5 dark:border-white/10 dark:bg-gray-900/70 dark:shadow-black/25 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative block flex-1">
            <span className="sr-only">Search the changelog</span>
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search versions, tools, or changes…"
              className="w-full rounded-full border border-gray-200 bg-white/80 py-2.5 pl-10 pr-10 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brandColor/50 focus:outline-none focus:ring-2 focus:ring-brandColor/20 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-gray-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-white/10 dark:hover:text-gray-200"
                aria-label="Clear search"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            )}
          </label>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by release channel">
            {typeOptions.map((option) => {
              const active = activeType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setActiveType(option.value)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandColor ${
                    active
                      ? "border-brandColor bg-brandColor text-white dark:border-emerald-300 dark:bg-emerald-300 dark:text-gray-950"
                      : "border-gray-200 bg-white/70 text-gray-600 hover:border-brandColor/40 hover:text-brandColor dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:text-emerald-300"
                  }`}
                >
                  {option.label}
                  <span
                    className={
                      active
                        ? "text-[10px] font-bold text-white/80 dark:text-gray-900/70"
                        : "text-[10px] font-bold text-gray-400"
                    }
                  >
                    {option.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1" aria-live="polite">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Showing <span className="font-semibold text-gray-800 dark:text-gray-200">{filteredEntries.length}</span>{" "}
          of {entries.length} entries
          {activeType !== "All" ? ` · ${TYPE_META[activeType]?.label ?? activeType}` : ""}
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {sortOrder === "newest" ? "Newest first" : "Oldest first"}
        </p>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="mt-5 rounded-3xl border border-dashed border-gray-300 bg-white/60 px-6 py-14 text-center dark:border-white/15 dark:bg-white/[0.02]">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            No releases match those filters.
          </p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Try a broader search, or clear the active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brandColor px-4 py-2 text-sm font-semibold text-white transition hover:bg-brandColorHover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandColor"
          >
            <RotateCcw aria-hidden className="size-3.5" />
            Clear filters
          </button>
        </div>
      ) : (
        <ol className="mt-5 space-y-4 sm:space-y-5">
          {filteredEntries.map((entry) => (
            <ReleaseCard key={entry.id} entry={entry} />
          ))}
        </ol>
      )}
    </section>
  );
}
