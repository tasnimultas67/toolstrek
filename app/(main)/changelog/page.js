import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  GitBranch,
  GitCommitHorizontal,
  GitFork,
  Github,
  History,
  Layers3,
  Sparkles,
  Star,
  Tag,
  Wrench,
} from "lucide-react";
import {
  CHANGELOG_ENTRIES,
  CHANGELOG_STATS,
  GITHUB_REPOSITORY_URL,
} from "@/lib/changelog";
import { getRepositoryOverview } from "@/lib/github";
import { SITE_URL, TOOL_COUNT } from "@/lib/siteConfig";
import CatalogGrowthChart from "./CatalogGrowthChart";
import ChangelogExplorer from "./ChangelogExplorer";

export const revalidate = 3600;

export const metadata = {
  title: "Changelog — Release History & Tool Counts",
  description: `Browse ${CHANGELOG_STATS.releaseCount} ToolsTrek releases with versioned history, catalog snapshots, category filters, GitHub source links, and direct links to every tool added. Current catalog: ${TOOL_COUNT} free browser-first tools.`,
  alternates: { canonical: SITE_URL + "/changelog" },
  keywords: [
    "ToolsTrek changelog",
    "ToolsTrek release notes",
    "ToolsTrek version history",
    "tool catalog history",
    "website changelog",
    "free online tools",
  ],
  openGraph: {
    type: "website",
    title: "ToolsTrek Changelog — Release History & Tool Counts",
    description:
      "Versioned release notes, catalog snapshots, category filters, and direct links to every new ToolsTrek tool.",
    url: SITE_URL + "/changelog",
    siteName: "ToolsTrek",
    images: [
      {
        url: `${SITE_URL}/brand/toolstrek-social-card.png`,
        width: 1200,
        height: 630,
        alt: "ToolsTrek changelog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolsTrek Changelog — Release History & Tool Counts",
    description:
      "Versioned release notes, catalog snapshots, category filters, and direct links to every new ToolsTrek tool.",
    images: [`${SITE_URL}/brand/toolstrek-social-card.png`],
  },
};

const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
};

function RepoStat({ label, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/45">
        <Icon aria-hidden className="size-3.5" />
        {label}
      </div>
      <p className="mt-1 text-lg font-semibold text-white">
        {value == null ? "—" : formatNumber(value)}
      </p>
    </div>
  );
}

function RepoLink({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/75 transition hover:border-emerald-300/40 hover:bg-emerald-300/10 hover:text-emerald-300"
    >
      {children}
      <ArrowUpRight aria-hidden className="size-3.5" />
    </a>
  );
}

const VERSION_CHANNELS = [
  {
    label: "Major",
    type: "major",
    description:
      "Major platform changes that may alter how the site works or affect compatibility.",
    dot: "bg-violet-500",
  },
  {
    label: "Minor",
    type: "minor",
    description:
      "Backward-compatible additions such as new tools, features, and catalog growth.",
    dot: "bg-brandColor dark:bg-emerald-400",
  },
  {
    label: "Patch",
    type: "patch",
    description:
      "Backward-compatible fixes, security improvements, and maintenance updates.",
    dot: "bg-amber-500",
  },
].map((channel) => ({
  ...channel,
  example:
    CHANGELOG_ENTRIES.find((entry) => entry.type === channel.type)?.version ?? "—",
}));

const Page = async () => {
  const repository = await getRepositoryOverview();

  const firstSnapshot = CHANGELOG_STATS.catalogGrowth[0];
  const latestSnapshot =
    CHANGELOG_STATS.catalogGrowth[CHANGELOG_STATS.catalogGrowth.length - 1];
  const catalogGrowth =
    firstSnapshot && latestSnapshot
      ? latestSnapshot.toolCount - firstSnapshot.toolCount
      : 0;
  const growthPercent =
    firstSnapshot && firstSnapshot.toolCount > 0
      ? Math.round((catalogGrowth / firstSnapshot.toolCount) * 100)
      : 0;

  const overviewStats = [
    {
      label: "Current catalog",
      value: formatNumber(TOOL_COUNT),
      suffix: "tools",
      detail: "Live tool registry",
      icon: Layers3,
    },
    {
      label: "Published releases",
      value: formatNumber(CHANGELOG_STATS.releaseCount),
      suffix: "entries",
      detail:
        CHANGELOG_STATS.datedUpdateCount > 0
          ? `${CHANGELOG_STATS.versionedCount} versioned · ${CHANGELOG_STATS.datedUpdateCount} dated`
          : `${CHANGELOG_STATS.versionedCount} numbered versions`,
      icon: History,
    },
    {
      label: "Latest numbered",
      value: CHANGELOG_STATS.latestVersionedEntry?.version ?? "—",
      suffix: "",
      detail: CHANGELOG_STATS.latestVersionedEntry?.dateLabel ?? "—",
      icon: Tag,
    },
    {
      label: "Tool links",
      value: formatNumber(CHANGELOG_STATS.totalAddedTools),
      suffix: "documented",
      detail: "Direct links to added tools",
      icon: Wrench,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/changelog`,
        url: `${SITE_URL}/changelog`,
        name: "ToolsTrek Changelog",
        description: `Versioned ToolsTrek release history with catalog snapshots, categories, tool links, and source control references across ${CHANGELOG_STATS.releaseCount} entries.`,
        isPartOf: {
          "@type": "WebSite",
          name: "ToolsTrek",
          url: SITE_URL,
        },
      },
      {
        "@type": "SoftwareApplication",
        name: "ToolsTrek",
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web",
        softwareVersion: CHANGELOG_STATS.latestVersionedEntry?.version ?? "v1.0.0",
        url: SITE_URL,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
      {
        "@type": "ItemList",
        name: "ToolsTrek release history",
        numberOfItems: CHANGELOG_STATS.releaseCount,
        itemListElement: CHANGELOG_ENTRIES.map((entry, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: `${entry.version ?? "Dated update"} — ${entry.title}`,
          url: `${SITE_URL}/changelog#${entry.anchor}`,
        })),
      },
    ],
  };

  return (
    <div className="overflow-hidden pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <section className="relative isolate pb-12 pt-28 sm:pb-16 sm:pt-36">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-130 w-215 -translate-x-1/2 rounded-full bg-brandColor/10 blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(100,116,139,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(100,116,139,0.07)_1px,transparent_1px)] bg-size-[44px_44px] mask-[radial-gradient(ellipse_at_top,black_25%,transparent_75%)]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-brandColor/15 bg-brandColor/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brandColor dark:text-emerald-300">
              <Sparkles aria-hidden className="size-3.5" />
              Release notes, version history & catalog stats
            </p>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-gray-900 dark:text-white sm:text-5xl md:text-6xl">
              ToolsTrek{" "}
              <span className="bg-linear-to-r from-brandColor via-emerald-500 to-brandColor bg-clip-text font-playfairDisplay italic text-transparent">
                changelog.
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-gray-600 dark:text-gray-400 sm:text-lg">
              Every release, every tool, and every catalog snapshot in one place.
              Browse versioned notes, filter by category, inspect tool counts,
              and jump straight to the source on GitHub.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/tools"
                className="group inline-flex items-center gap-2 rounded-full bg-brandColor px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brandColor/25 transition-all duration-200 hover:bg-brandColorHover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brandColor"
              >
                Explore all {TOOL_COUNT} tools
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <a
                href={repository.url ?? GITHUB_REPOSITORY_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white/80 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-brandColor/40 hover:text-brandColor dark:border-white/10 dark:bg-white/5 dark:text-gray-200 dark:hover:text-emerald-300"
              >
                <Github aria-hidden className="size-4" />
                View repository
                <ArrowUpRight aria-hidden className="size-4" />
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-gray-500 dark:text-gray-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 aria-hidden className="size-3.5 text-brandColor dark:text-emerald-300" />
                {CHANGELOG_STATS.releaseCount} documented releases
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 aria-hidden className="size-3.5 text-brandColor dark:text-emerald-300" />
                {CHANGELOG_STATS.versionedCount} numbered versions
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 aria-hidden className="size-3.5 text-brandColor dark:text-emerald-300" />
                {CHANGELOG_STATS.categoryCount} categories
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 aria-hidden className="size-3.5 text-brandColor dark:text-emerald-300" />
                Source-linked entries
              </span>
            </div>
          </div>

          <section
            aria-label="Changelog overview"
            className="mx-auto mt-10 grid max-w-6xl gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {overviewStats.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-gray-200/80 bg-white/80 p-4 text-left shadow-sm shadow-black/5 dark:border-white/10 dark:bg-gray-900/65"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
                      {item.label}
                    </p>
                    <span className="flex size-7 items-center justify-center rounded-full bg-brandColor/10 text-brandColor dark:text-emerald-300">
                      <Icon aria-hidden className="size-3.5" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
                    {item.value}
                    {item.suffix && (
                      <span className="ml-1 text-xs font-medium text-gray-500 dark:text-gray-400">
                        {item.suffix}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </section>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-14 sm:space-y-16">
          <section aria-labelledby="version-control-heading">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
                  Version control
                </p>
                <h2
                  id="version-control-heading"
                  className="mt-1 text-2xl font-semibold tracking-tight text-gray-900 dark:text-white sm:text-3xl"
                >
                  Releases backed by real source history
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                  Each numbered release maps to a commit window on GitHub.
                  Repository metadata is read from the public GitHub API and
                  cached for an hour.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/70 px-3 py-1.5 text-xs font-semibold text-gray-600 dark:border-white/10 dark:bg-white/5 dark:text-gray-300">
                <GitBranch aria-hidden className="size-3.5" />
                {repository.defaultBranch} branch
              </span>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="relative overflow-hidden rounded-3xl bg-gray-950 p-5 text-white shadow-xl shadow-black/20 sm:p-7">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-emerald-400/10 blur-3xl"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-size-[32px_32px] mask-[radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
                />

                <div className="relative">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="flex size-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                        <Github aria-hidden className="size-5" />
                      </span>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
                          Public repository
                        </p>
                        <a
                          href={repository.url ?? GITHUB_REPOSITORY_URL}
                          target="_blank"
                          rel="noreferrer"
                          className="text-lg font-semibold text-white transition hover:text-emerald-300"
                        >
                          {repository.name}
                        </a>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/20">
                      <GitBranch aria-hidden className="size-3.5" />
                      {repository.defaultBranch}
                    </span>
                  </div>

                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/65">
                    {repository.description}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                    <RepoStat label="Stars" value={repository.stars} icon={Star} />
                    <RepoStat label="Forks" value={repository.forks} icon={GitFork} />
                    <RepoStat
                      label="Commits"
                      value={repository.commitsCount}
                      icon={GitCommitHorizontal}
                    />
                    <RepoStat
                      label="Releases"
                      value={repository.releasesCount}
                      icon={Tag}
                    />
                    <RepoStat
                      label="Tags"
                      value={repository.tagsCount}
                      icon={GitBranch}
                    />
                  </div>

                  {repository.latestCommit ? (
                    <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-white/45">
                        <span className="inline-flex items-center gap-1.5">
                          <GitCommitHorizontal aria-hidden className="size-3.5" />
                          Latest commit
                        </span>
                        <a
                          href={repository.latestCommit.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-emerald-300 transition hover:underline"
                        >
                          {repository.latestCommit.shortSha}
                        </a>
                        <span aria-hidden>·</span>
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays aria-hidden className="size-3.5" />
                          {formatDate(repository.latestCommit.date)}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-sm font-medium text-white">
                        {repository.latestCommit.message}
                      </p>
                      <p className="mt-1 text-xs text-white/45">
                        by {repository.latestCommit.author}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-xs leading-relaxed text-white/55">
                      Live commit metadata is temporarily unavailable. The
                      repository links below still open the current source
                      history.
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap gap-2">
                    <RepoLink href={repository.url ?? GITHUB_REPOSITORY_URL}>
                      Repository
                    </RepoLink>
                    <RepoLink
                      href={`${repository.url ?? GITHUB_REPOSITORY_URL}/commits/${repository.defaultBranch}`}
                    >
                      Commit history
                    </RepoLink>
                    <RepoLink
                      href={`${repository.url ?? GITHUB_REPOSITORY_URL}/releases`}
                    >
                      Releases
                    </RepoLink>
                    <RepoLink
                      href={`${repository.url ?? GITHUB_REPOSITORY_URL}/issues`}
                    >
                      Issues
                    </RepoLink>
                  </div>

                  {!repository.available && (
                    <p className="mt-3 text-[11px] leading-relaxed text-amber-200/80">
                      GitHub statistics could not be loaded for this build. The
                      release timeline and catalog data below are unaffected.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-gray-200/80 bg-white/85 p-5 shadow-sm shadow-black/5 dark:border-white/10 dark:bg-gray-900/70 dark:shadow-black/25 sm:p-6">
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-full bg-brandColor/10 text-brandColor dark:text-emerald-300">
                    <Tag aria-hidden className="size-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                      How versions work
                    </h3>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Semantic versioning across every release
                    </p>
                  </div>
                </div>

                <ul className="mt-4 space-y-3">
                  {VERSION_CHANNELS.map((channel) => (
                    <li key={channel.label} className="flex gap-3">
                      <span
                        aria-hidden
                        className={`mt-1.5 size-2.5 shrink-0 rounded-full ${channel.dot}`}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-gray-900 dark:text-white">
                            {channel.label}
                          </span>
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 font-mono text-[10px] text-gray-500 dark:bg-white/10 dark:text-gray-400">
                            {channel.example}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                          {channel.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 rounded-2xl border border-gray-200/80 bg-gray-50/70 p-3.5 text-xs leading-relaxed text-gray-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-gray-400">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    Latest numbered release:
                  </span>{" "}
                  {CHANGELOG_STATS.latestVersionedEntry?.version ?? "—"} ·{" "}
                  {CHANGELOG_STATS.latestVersionedEntry?.typeLabel ?? "Release"} ·{" "}
                  {CHANGELOG_STATS.latestVersionedEntry?.dateLabel ?? "—"}.
                  <span className="mt-1 block">
                    Open a release entry to view its matching GitHub commit history.
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="catalog-growth-heading">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
                  Catalog history
                </p>
                <h2
                  id="catalog-growth-heading"
                  className="mt-1 text-2xl font-semibold tracking-tight text-gray-900 dark:text-white sm:text-3xl"
                >
                  Catalog growth, release by release
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                  Every numbered release records how many tools the catalog
                  contained. The chart uses those snapshots, not estimates.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-brandColor/10 px-3 py-1.5 text-brandColor dark:text-emerald-300">
                  +{formatNumber(catalogGrowth)} tools since {firstSnapshot?.label}
                </span>
                <span className="rounded-full border border-gray-200 bg-white/70 px-3 py-1.5 text-gray-600 dark:border-white/10 dark:bg-white/5 dark:text-gray-300">
                  {growthPercent}% growth
                </span>
              </div>
            </div>

            <CatalogGrowthChart snapshots={CHANGELOG_STATS.catalogGrowth} />

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-200/80 bg-white/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
                  First recorded snapshot
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                  {firstSnapshot
                    ? `${formatNumber(firstSnapshot.toolCount)} tools · ${firstSnapshot.label}`
                    : "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200/80 bg-white/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
                  Latest numbered release
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                  {CHANGELOG_STATS.latestVersionedEntry
                    ? `${formatNumber(CHANGELOG_STATS.latestVersionedEntry.toolCount ?? 0)} tools · ${CHANGELOG_STATS.latestVersionedEntry.version}`
                    : "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200/80 bg-white/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400">
                  Current live registry
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                  {formatNumber(TOOL_COUNT)} tools
                </p>
              </div>
            </div>
          </section>

          <ChangelogExplorer entries={CHANGELOG_ENTRIES} />

          <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-gray-200/80 bg-gray-50/80 px-5 py-5 sm:flex-row sm:items-center sm:px-6 dark:border-white/10 dark:bg-gray-900/45">
            <div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                Ready to try the newest additions?
              </h2>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Browse the full {TOOL_COUNT}-tool catalog, or inspect the source
                behind every release.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/tools"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brandColor px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brandColorHover"
              >
                Browse tools <ArrowUpRight aria-hidden className="size-4" />
              </Link>
              <a
                href={repository.url ?? GITHUB_REPOSITORY_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 transition hover:border-brandColor/40 hover:text-brandColor dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:text-emerald-300"
              >
                <Github aria-hidden className="size-4" />
                Source
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
