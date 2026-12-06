import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { CHANGELOG_ENTRIES } from "@/lib/changelog";
import { SITE_URL } from "@/lib/siteConfig";

export const metadata = {
  title: "Changelog",
  description:
    "Explore the ToolsTrek release history, with updates to its browser-based tools, features, and website.",
  alternates: { canonical: SITE_URL + "/changelog" },
  keywords: [
    "ToolsTrek changelog",
    "ToolsTrek release notes",
    "website improvements",
    "website updates",
  ],
  openGraph: {
    title: "ToolsTrek Changelog",
    description:
      "Explore the ToolsTrek release history, from the first public launch to the latest website updates.",
    url: SITE_URL + "/changelog",
  },
};

const getChangeCount = (entry) =>
  entry.changes?.reduce((total, group) => total + group.items.length, 0) ?? 0;

const Page = () => (
  <div className="overflow-hidden pb-12">
    <section className="relative isolate pb-12 pt-28 sm:pb-16 sm:pt-36">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-130 w-215 -translate-x-1/2 rounded-full bg-brandColor/10 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(100,116,139,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(100,116,139,0.07)_1px,transparent_1px)] bg-size-[44px_44px] mask-[radial-gradient(ellipse_at_top,black_25%,transparent_75%)]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-brandColor/15 bg-brandColor/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brandColor dark:text-emerald-300">
            <Sparkles aria-hidden className="size-3.5" />
            Product updates
          </p>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-gray-900 dark:text-white sm:text-5xl md:text-6xl">
            The story of{" "}
            <span className="bg-linear-to-r from-brandColor via-emerald-500 to-brandColor bg-clip-text font-playfairDisplay italic text-transparent">
              ToolsTrek.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-gray-600 dark:text-gray-400 sm:text-lg">
            A release history of new tools, useful improvements, and fixes from
            the first public launch to today. Open any update to see the full
            details.
          </p>
          <Link
            href="/tools"
            className="group mt-7 inline-flex items-center gap-2 rounded-full bg-brandColor px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brandColor/25 transition-all duration-200 hover:bg-brandColorHover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandColor"
          >
            Explore all tools
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
          <p className="mt-5 text-xs font-medium text-gray-500 dark:text-gray-500">
            {CHANGELOG_ENTRIES.length} updates · September 2025–December 2026
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-4xl">
          <ol className="space-y-4">
            {CHANGELOG_ENTRIES.map((entry) => {
              const changeCount = getChangeCount(entry);
              const highlightCount = entry.highlights?.length ?? 0;
              const categories = entry.categories ?? [];

              return (
                <li key={entry.id}>
                  <details
                    name="changelog"
                    className="group overflow-hidden rounded-3xl border border-gray-200/80 bg-white/85 shadow-sm shadow-black/5 transition duration-300 hover:border-brandColor/30 hover:shadow-md open:border-brandColor/25 open:shadow-xl open:shadow-brandColor/5 dark:border-white/10 dark:bg-gray-900/70 dark:shadow-black/25 dark:hover:border-emerald-300/20 dark:open:border-emerald-300/25"
                  >
                    <summary className="list-none cursor-pointer px-5 py-5 transition-colors hover:bg-gray-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brandColor [&::-webkit-details-marker]:hidden sm:px-7 sm:py-6 dark:hover:bg-white/[0.025]">
                      <div className="flex flex-wrap items-center gap-2">
                        {entry.version && (
                          <span className="rounded-full bg-brandColor/10 px-3 py-1 text-xs font-semibold text-brandColor dark:text-emerald-300">
                            {entry.version}
                          </span>
                        )}
                        {categories.slice(0, 2).map((category) => (
                          <span
                            key={category}
                            className="rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-600 dark:border-white/10 dark:text-gray-400"
                          >
                            {category}
                          </span>
                        ))}
                        {categories.length > 2 && (
                          <span className="rounded-full border border-gray-200 px-2.5 py-1 text-xs text-gray-500 dark:border-white/10 dark:text-gray-500">
                            +{categories.length - 2}
                          </span>
                        )}
                        <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-500">
                          <CalendarDays aria-hidden className="size-3.5" />
                          <time dateTime={entry.date}>{entry.dateLabel}</time>
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-4">
                        <div className="min-w-0 flex-1">
                          <h2 className="text-lg font-semibold leading-snug tracking-tight text-gray-900 transition-colors group-open:text-brandColor dark:text-white dark:group-open:text-emerald-300 sm:text-xl">
                            {entry.title}
                          </h2>
                          <p className="mt-2 text-xs font-medium text-gray-500 dark:text-gray-500">
                            {changeCount}{" "}
                            {changeCount === 1 ? "change" : "changes"}
                            {highlightCount > 0 && (
                              <>
                                {" · "}
                                {highlightCount}{" "}
                                {highlightCount === 1
                                  ? "highlight"
                                  : "highlights"}
                              </>
                            )}
                            <span className="ml-2 text-brandColor dark:text-emerald-300">
                              · View details
                            </span>
                          </p>
                        </div>
                        <span
                          aria-hidden
                          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-50 text-gray-500 transition duration-300 group-open:rotate-180 group-open:border-brandColor/25 group-open:bg-brandColor/10 group-open:text-brandColor dark:border-white/10 dark:bg-white/5 dark:text-gray-400 dark:group-open:text-emerald-300"
                        >
                          <ChevronDown className="size-4" />
                        </span>
                      </div>
                    </summary>

                    <div className="space-y-7 border-t border-gray-100 px-5 pb-6 pt-5 dark:border-white/10 sm:px-7 sm:pb-7">
                      {entry.summary && (
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-500">
                            Release overview
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-gray-700 dark:text-gray-300 sm:text-base">
                            {entry.summary}
                          </p>
                        </div>
                      )}

                      {highlightCount > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-500">
                            Highlights
                          </h3>
                          <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            {entry.highlights.map((highlight) => (
                              <Link
                                key={highlight.title}
                                href={highlight.link}
                                className="group/highlight rounded-2xl border border-gray-200/80 bg-gray-50/80 p-4 transition hover:border-brandColor/35 hover:bg-brandColor/5 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-emerald-300/30 dark:hover:bg-emerald-300/5"
                              >
                                <span className="flex items-center justify-between gap-3 text-xs font-semibold text-brandColor dark:text-emerald-300">
                                  {highlight.tag}
                                  <ArrowUpRight
                                    aria-hidden
                                    className="size-3.5 shrink-0 transition-transform group-hover/highlight:translate-x-0.5 group-hover/highlight:-translate-y-0.5"
                                  />
                                </span>
                                <span className="mt-2 block text-sm font-semibold text-gray-900 dark:text-white">
                                  {highlight.title}
                                </span>
                                <span className="mt-1.5 block text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                                  {highlight.description}
                                </span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {entry.changes?.length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-500">
                            What changed
                          </h3>
                          <div className="mt-4 space-y-5">
                            {entry.changes.map((group) => (
                              <section key={group.type}>
                                <span className="inline-flex rounded-full border border-brandColor/15 bg-brandColor/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-brandColor dark:text-emerald-300">
                                  {group.type}
                                </span>
                                <ul className="mt-3 space-y-2.5">
                                  {group.items.map((item, index) => (
                                    <li
                                      key={group.type + "-" + index}
                                      className="flex items-start gap-3 text-sm leading-relaxed text-gray-700 dark:text-gray-300"
                                    >
                                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brandColor dark:bg-emerald-300" />
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </section>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mx-auto mt-10 flex max-w-4xl flex-col items-start justify-between gap-4 rounded-2xl border border-gray-200/80 bg-gray-50/80 px-5 py-5 sm:flex-row sm:items-center sm:px-6 dark:border-white/10 dark:bg-gray-900/45">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
              Have a task to solve?
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Browse the free, browser-based tools available on ToolsTrek.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 transition hover:border-brandColor/40 hover:text-brandColor dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:text-emerald-300"
          >
            Browse tools <ArrowUpRight aria-hidden className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  </div>
);

export default Page;
