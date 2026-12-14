import { changelogData } from "./changelogData";
import toolsData from "./toolsData.json";

export const GITHUB_REPOSITORY = "tasnimultas67/toolstrek";
export const GITHUB_REPOSITORY_URL = `https://github.com/${GITHUB_REPOSITORY}`;

const CURRENT_TOOL_COUNT = toolsData.length;
const toolsByRoute = new Map(toolsData.map((tool) => [tool.link, tool]));

/**
 * Some older release notes linked to routes that have since been renamed.
 * Keep the historical link useful by resolving it to the current route.
 */
const TOOL_ROUTE_ALIASES = {
  "/tools/wifi-qr-code": "/tools/wifi-qr",
  "/tools/health-checkup": "/tools/health-checkup-recommender",
};

/**
 * Catalog snapshots recorded by each release.
 *
 * Values are taken from the release notes, the per-release README/FAQ
 * documentation, and the tools registry at the matching release commit.
 * `v2.0.0` predates the central registry, so its "90+" claim is shown as-is
 * instead of being treated as an exact number.
 */
const CATALOG_SNAPSHOTS = {
  "v3.1.0": { count: 229 },
  "v3.0.1": { count: 227 },
  "v3.0.0": { count: 227 },
  "v2.23.0": { count: 129 },
  "v2.22.0": { count: 123 },
  "v2.21.0": { count: 113 },
  "v2.20.0": { count: 112 },
  "v2.19.0": { count: 111 },
  "v2.18.0": { count: 111 },
  "v2.17.2": { count: 110 },
  "v2.17.1": { count: 110 },
  "v2.17.0": { count: 110 },
  "v2.16.0": { count: 110 },
  "v2.15.2": { count: 109 },
  "v2.15.1": { count: 109 },
  "v2.15.0": { count: 109 },
  "v2.14.0": { count: 107 },
  "v2.13.0": { count: 106 },
  "v2.12.0": { count: 104 },
  "v2.11.0": { count: 103 },
  "v2.10.0": { count: 102 },
  "v2.09.0": { count: 101 },
  "v2.08.0": { count: 96 },
  "v2.7.0": { count: 95 },
  "v2.6.0": { count: 94 },
  "v2.5.0": { count: 90 },
  "v2.4.0": { count: 59 },
  "v2.3.0": { count: 27 },
  "v2.2.0": { count: null },
  "v2.1.0": { count: null },
  "v2.0.0": { count: null, display: "90+", source: "Release notes (90+ tools)" },
  "v1.0.0": { count: null },
};

/**
 * Tool routes introduced by releases whose changelog entries predate the
 * explicit `addedToolRoutes` field. Recent entries declare their routes
 * directly and take priority over this map.
 */
const NEW_TOOL_ROUTES = {
  "v2.23.0": [
    "/tools/pregnancy-due-date-calculator",
    "/tools/uuid-ulid-generator",
    "/tools/fuel-cost-calculator",
    "/tools/meeting-time-planner",
    "/tools/passport-photo-maker",
    "/tools/flight-duration-calculator",
  ],
  "v2.22.0": [
    "/tools/image-watermark",
    "/tools/collage-maker",
    "/tools/image-editor",
    "/tools/image-compressor",
    "/tools/percentage-calculator",
    "/tools/text-diff",
    "/tools/barcode-generator",
    "/tools/background-remover",
    "/tools/pdf-unlocker",
    "/tools/audio-converter",
  ],
  "v2.21.0": ["/tools/dog-cat-age-calculator"],
  "v2.20.0": ["/tools/age-on-other-planets"],
  "v2.19.0": [],
  "v2.18.0": ["/tools/country-visited-map"],
  "v2.17.2": [],
  "v2.17.1": [],
  "v2.17.0": [],
  "v2.16.0": ["/tools/polar-chart-generator"],
  "v2.15.2": [],
  "v2.15.1": [],
  "v2.15.0": ["/tools/line-chart-generator", "/tools/funnel-chart-generator"],
  "v2.14.0": ["/tools/radar-chart-generator"],
  "v2.13.0": ["/tools/pie-chart-generator", "/tools/bar-chart-generator"],
  "v2.12.0": ["/tools/sleep-calculator"],
  "v2.11.0": ["/tools/remove-metadata"],
  "v2.10.0": ["/tools/box-shadow-generator"],
  "v2.09.0": [
    "/tools/task-prioritizer",
    "/tools/countdown-timer",
    "/tools/days-until-calculator",
    "/tools/pomodoro-timer",
  ],
  "v2.08.0": ["/tools/dynamic-time-greeting-generator"],
  "v2.7.0": ["/tools/online-notepad"],
  "v2.6.0": ["/tools/daily-planner", "/tools/random-number-generator"],
  "v2.5.0": [
    "/tools/hash-generator",
    "/tools/regex-tester",
    "/tools/health-checkup-recommender",
  ],
  "v2.4.0": ["/tools/full-page-screenshot", "/tools/zip-creator"],
  "v2.3.0": ["/tools/todo-tool", "/tools/pdf-split"],
  "v2.2.0": [],
  "v2.1.0": ["/tools/pdf-merger", "/tools/wifi-qr", "/tools/image-to-text"],
  "v2.0.0": [],
  "v1.0.0": [],
};

const recentEntries = [
  {
    id: "december-tool-refinements",
    version: "v2.27.0",
    type: "minor",
    date: "2026-12-05",
    dateLabel: "December 2–5, 2026",
    categories: [
      "New Tools",
      "Games",
      "Calculator",
      "Internet",
      "Education",
      "Improvements",
    ],
    toolCount: 222,
    githubSince: "2026-12-02",
    githubUntil: "2026-12-05",
    addedToolRoutes: [
      "/tools/gdp-calculator",
      "/tools/bandwidth-calculator",
      "/tools/electricity-calculator",
      "/tools/rubiks-cube-solver",
    ],
    title: "A new cube solver and more consistent tool pages",
    summary:
      "December brought a Rubik’s Cube solver and a round of improvements that make tool pages more consistent, responsive, and reliable.",
    changes: [
      {
        type: "Added",
        items: ["Added a Rubik’s Cube solver and related cube tools."],
      },
      {
        type: "Improved",
        items: [
          "Unified responsive layouts and metadata across tool pages.",
          "Expanded generator workflows and refactored the Hash Generator page.",
          "Improved Pomodoro Timer storage hydration to prevent server and browser display mismatches.",
        ],
      },
    ],
  },
  {
    id: "late-november-tool-expansion",
    version: "v2.26.0",
    type: "minor",
    date: "2026-11-30",
    dateLabel: "November 25–30, 2026",
    categories: [
      "New Tools",
      "Developer",
      "Design",
      "Education",
      "Finance",
      "Fun",
      "Health",
      "Math",
      "Media",
      "PDF",
      "Productivity",
      "Text",
      "Travel",
    ],
    toolCount: 218,
    githubSince: "2026-11-25",
    githubUntil: "2026-11-30",
    addedToolRoutes: [
      "/tools/heic-converter",
      "/tools/bangla-dummy-text-generator",
      "/tools/arabic-dummy-text-generator",
      "/tools/persian-dummy-text-generator",
      "/tools/french-dummy-text-generator",
      "/tools/portuguese-dummy-text-generator",
      "/tools/turkish-dummy-text-generator",
      "/tools/spanish-dummy-text-generator",
      "/tools/german-dummy-text-generator",
      "/tools/russian-dummy-text-generator",
      "/tools/indonesian-dummy-text-generator",
      "/tools/italian-dummy-text-generator",
      "/tools/ukrainian-dummy-text-generator",
      "/tools/chinese-dummy-text-generator",
      "/tools/hindi-dummy-text-generator",
      "/tools/nepali-dummy-text-generator",
      "/tools/css-grid-generator",
      "/tools/matrix-generator",
      "/tools/password-entropy-calculator",
      "/tools/trigonometric-calculator",
      "/tools/color-contrast-checker",
      "/tools/pdf-page-rotator",
      "/tools/dns-email-auth-checker",
      "/tools/api-request-builder",
      "/tools/cron-expression-builder",
      "/tools/pdf-ocr-text-extractor",
      "/tools/robots-sitemap-validator",
      "/tools/nutrition-calculator",
      "/tools/calorie-calculator",
      "/tools/cooking-converter",
      "/tools/running-pace-calculator",
      "/tools/tic-tac-toe",
      "/tools/rock-paper-scissors",
      "/tools/number-guessing-game",
      "/tools/memory-match-game",
      "/tools/google-serp-preview",
      "/tools/emoji-remover-extractor",
      "/tools/kanban-board-online",
      "/tools/css-flexbox-generator",
      "/tools/pagespeed-core-web-vitals",
      "/tools/accessibility-audit-assistant",
      "/tools/staircase-calculator",
      "/tools/paint-calculator",
      "/tools/tile-calculator",
      "/tools/geodetic-distance-calculator",
      "/tools/land-unit-converter",
      "/tools/projectile-motion-calculator",
      "/tools/sign-pdf",
      "/tools/remove-pdf-annotations",
      "/tools/markdown-to-pdf",
      "/tools/remove-pdf-restrictions",
      "/tools/text-to-ascii-art-generator",
      "/tools/emoji-copy",
      "/tools/is-it-down",
      "/tools/fraction-calculator",
      "/tools/quadratic-equation",
      "/tools/prime-number-explorer",
      "/tools/sequence-pattern-explorer",
      "/tools/ratio-proportion-calculator",
      "/tools/scientific-calculator",
      "/tools/scientific-notation-converter",
      "/tools/volume-calculator",
      "/tools/area-calculator",
      "/tools/half-life-calculator",
    ],
    title: "More tools for documents, development, math, and everyday tasks",
    summary:
      "A broad late-November release added practical utilities across document handling, web development, math, home projects, media, and planning.",
    changes: [
      {
        type: "Added",
        items: [
          "Added PDF OCR and page rotation, robots.txt validation, and trigonometry tools.",
          "Introduced dummy text generators, an HEIC converter, a CSS Grid Generator, emoji tools, and an online Kanban board.",
          "Added a PageSpeed and Core Web Vitals Analyzer, projectile-motion calculator, and staircase, tile, and paint calculators.",
          "Expanded math and number tools with factorial and Fibonacci generators, a quadratic solver, prime and sequence explorers, volume calculations, and number-to-words improvements.",
          "Added emoji copying and text-to-ASCII-art utilities.",
        ],
      },
    ],
  },
  {
    id: "november-tool-expansion",
    version: "v2.25.0",
    type: "minor",
    date: "2026-11-10",
    dateLabel: "November 2–10, 2026",
    categories: [
      "New Tools",
      "Developer",
      "Design",
      "Education",
      "Finance",
      "Fun",
      "Health",
      "Media",
      "Productivity",
      "Security",
      "Text",
    ],
    toolCount: 154,
    githubSince: "2026-11-02",
    githubUntil: "2026-11-10",
    addedToolRoutes: [
      "/tools/image-cropper",
      "/tools/invoice-generator",
      "/tools/url-encoder-decoder",
      "/tools/wheel-spinner",
      "/tools/random-picker",
      "/tools/coin-flip-dice",
      "/tools/screen-recorder",
      "/tools/video-trimmer",
      "/tools/voice-recorder",
      "/tools/meme-generator",
      "/tools/video-to-gif",
      "/tools/resume-builder",
      "/tools/shoe-clothing-size-converter",
      "/tools/print-size-calculator",
      "/tools/freelance-rate-calculator",
      "/tools/business-card-maker",
      "/tools/letterhead-maker",
      "/tools/config-file-generator",
      "/tools/subtitle-editor",
      "/tools/baby-growth-feeding-calculator",
      "/tools/suspicious-url-analyzer",
      "/tools/html-email-signature-generator",
      "/tools/factorial-calculator",
      "/tools/fibonacci-generator",
      "/tools/matrix-calculator",
    ],
    title: "A substantial expansion of the tools library",
    summary:
      "November added a wide mix of creative, media, document, developer, and calculator tools, with new pages connected to the site’s metadata and FAQ content.",
    changes: [
      {
        type: "Added",
        items: [
          "Added a URL Encoder/Decoder, Image Cropper, invoice generator, wheel spinner, coin flip and dice tools, and random picker.",
          "Added screen and voice recorders, a video trimmer, Video to GIF, and a meme generator.",
          "Introduced a resume builder, business card and letterhead makers, HTML email signature generator, subtitle editor, and config file generator.",
          "Added baby growth and feeding, freelance rate, print size, shoe and clothing size, factorial, Fibonacci, and matrix calculators.",
          "Added a Suspicious URL Analyzer.",
          "Integrated metadata and FAQ content for the new tool pages.",
        ],
      },
    ],
  },
  {
    id: "october-platform-polish",
    version: "v2.24.0",
    type: "minor",
    date: "2026-10-25",
    dateLabel: "October 24–25, 2026",
    categories: ["Platform", "Design", "Offline"],
    toolCount: 129,
    githubSince: "2026-10-24",
    githubUntil: "2026-10-25",
    title: "A refreshed brand and stronger offline support",
    summary:
      "The website received a visual refresh and improved offline foundations, along with updates to its brand assets and content pages.",
    changes: [
      {
        type: "Added",
        items: [
          "Added a service worker with an offline support and caching strategy.",
          "Refreshed the brand kit, social cards, app icons, and light and dark logo components.",
        ],
      },
      {
        type: "Improved",
        items: [
          "Refined the FAQ and tools browsing experience.",
          "Added supporting navigation and tool discovery components.",
        ],
      },
    ],
  },
];

const toAnchor = (value) =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const formatIsoDateLabel = (isoDate) =>
  new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

/**
 * Release data stores a human label (`October 2026`) and a machine date
 * (`2026-10-22`). Prefer the machine date everywhere, and build a precise
 * label from it when the entry does not provide one.
 */
const getIsoDate = (entry) => {
  if (ISO_DATE.test(entry.isoDate ?? "")) return entry.isoDate;
  if (ISO_DATE.test(entry.date ?? "")) return entry.date;
  return null;
};

const formatDateLabel = (entry) => {
  if (entry.dateLabel) return entry.dateLabel;
  const isoDate = getIsoDate(entry);
  if (isoDate) return formatIsoDateLabel(isoDate);
  return entry.date ?? entry.isoDate ?? "";
};

const getGitHubHistoryUrl = (since, until = since) => {
  if (!since) return undefined;
  const params = new URLSearchParams({
    since: `${since}T00:00:00Z`,
    until: `${until}T23:59:59Z`,
  });
  return `${GITHUB_REPOSITORY_URL}/commits/main?${params.toString()}`;
};

const resolveToolRoute = (route) => {
  if (!route) return null;
  const normalizedRoute = TOOL_ROUTE_ALIASES[route] ?? route;
  return toolsByRoute.get(normalizedRoute) ?? null;
};

const slimTool = (tool) => ({
  title: tool.title,
  link: tool.link,
  description: tool.description,
  categories: tool.categories ?? [],
  icon: tool.icon ?? null,
});

const getToolCountFromText = (text) => {
  if (!text) return null;
  const patterns = [
    /grows to ([\d,]+) tools/i,
    /now has ([\d,]+) tools/i,
    /its ([\d,]+)(?:st|nd|rd|th) utility/i,
    /documented tool count(?: to)? \(?([\d,]+)\)?/i,
    /now ([\d,]+) tools/i,
    /([\d,]+) high-performance client-side tools/i,
    /catalog to ([\d,]+)(?: high-performance client-side)? tools/i,
    /([\d,]+) tools across/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return Number(match[1].replaceAll(",", ""));
    }
  }

  return null;
};

const getRecordedToolCount = (entry) => {
  if (typeof entry.toolCount === "number") {
    return { count: entry.toolCount, display: String(entry.toolCount) };
  }

  const snapshot = CATALOG_SNAPSHOTS[entry.version];
  if (snapshot) {
    return {
      count: snapshot.count,
      display: snapshot.display ?? (snapshot.count == null ? "—" : String(snapshot.count)),
      source: snapshot.source,
    };
  }

  const fromSummary = getToolCountFromText(entry.summary);
  if (fromSummary != null) {
    return { count: fromSummary, display: String(fromSummary), source: "Release notes" };
  }

  const changelogText = (entry.changes ?? [])
    .flatMap((group) => group.items ?? [])
    .join(" ");
  const fromChanges = getToolCountFromText(changelogText);
  if (fromChanges != null) {
    return { count: fromChanges, display: String(fromChanges), source: "Release notes" };
  }

  return { count: null, display: "—" };
};

const getAddedToolRoutes = (entry) => {
  if (entry.addedToolRoutes?.length) return entry.addedToolRoutes;
  if (NEW_TOOL_ROUTES[entry.version]) return NEW_TOOL_ROUTES[entry.version];

  return (entry.highlights ?? [])
    .filter((highlight) => highlight.tag === "Added" && highlight.link)
    .map((highlight) => highlight.link);
};

const normalizeEntry = (entry) => {
  const addedTools = [];
  for (const route of getAddedToolRoutes(entry)) {
    const tool = resolveToolRoute(route);
    if (tool && !addedTools.some((item) => item.link === tool.link)) {
      addedTools.push(slimTool(tool));
    }
  }

  const addedLinks = new Set(addedTools.map((tool) => tool.link));
  const relatedTools = [];
  const highlights = (entry.highlights ?? []).map((highlight) => {
    const tool = resolveToolRoute(highlight.link);
    if (tool && !addedLinks.has(tool.link) && !relatedTools.some((item) => item.link === tool.link)) {
      relatedTools.push(slimTool(tool));
    }
    return {
      ...highlight,
      href: tool?.link ?? null,
    };
  });

  const toolCountInfo = getRecordedToolCount(entry);
  const categories = entry.categories ?? [];
  const date = getIsoDate(entry) ?? entry.date ?? entry.isoDate;
  const type = entry.version ? (entry.type ?? "minor") : "update";
  const typeLabel =
    type === "major"
      ? "Major release"
      : type === "minor"
        ? "Minor release"
        : type === "patch"
          ? "Patch release"
          : "Dated update";

  const changeCount =
    entry.changes?.reduce((total, group) => total + (group.items?.length ?? 0), 0) ?? 0;

  return {
    id: entry.id ?? entry.version,
    anchor: `release-${toAnchor(entry.id ?? entry.version ?? date)}`,
    version: entry.version ?? null,
    isVersioned: Boolean(entry.version),
    isLatest: false,
    date,
    dateLabel: formatDateLabel(entry),
    type,
    typeLabel,
    title: entry.title,
    summary: entry.summary ?? "",
    categories,
    toolCount: toolCountInfo.count,
    toolCountDisplay: toolCountInfo.display,
    toolCountSource: toolCountInfo.source ?? "Catalog registry",
    addedTools,
    relatedTools,
    highlights,
    changes: entry.changes ?? [],
    changeCount,
    highlightCount: entry.highlights?.length ?? 0,
    githubUrl: getGitHubHistoryUrl(entry.githubSince ?? entry.isoDate ?? date, entry.githubUntil),
    searchText: [
      entry.version,
      date,
      entry.dateLabel,
      entry.title,
      entry.summary,
      ...categories,
      ...addedTools.flatMap((tool) => [tool.title, tool.description, ...tool.categories]),
      ...relatedTools.flatMap((tool) => [tool.title, tool.description, ...tool.categories]),
      ...highlights.flatMap((highlight) => [
        highlight.title,
        highlight.description,
        highlight.tag,
      ]),
      ...(entry.changes ?? []).flatMap((group) => [group.type, ...(group.items ?? [])]),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  };
};

const normalizedEntries = [...recentEntries, ...changelogData].map((entry) =>
  normalizeEntry(entry),
);

/**
 * Newest snapshot last. Same-day releases (v2.17.0, v2.17.2, …) share a date,
 * so fall back to semantic version order to keep the deltas monotonic.
 */
const parseVersionParts = (version) =>
  String(version ?? "")
    .replace(/^v/i, "")
    .split(".")
    .map((part) => Number.parseInt(part, 10) || 0);

const compareChronologically = (a, b) => {
  const byDate = String(a.date).localeCompare(String(b.date));
  if (byDate !== 0) return byDate;

  const aParts = parseVersionParts(a.version);
  const bParts = parseVersionParts(b.version);
  const length = Math.max(aParts.length, bParts.length);
  for (let index = 0; index < length; index += 1) {
    const difference = (aParts[index] ?? 0) - (bParts[index] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
};

// Display order is newest first, independent of how the data sources are
// concatenated. Same-day releases are ordered by semantic version.
const entries = [...normalizedEntries]
  .sort((a, b) => compareChronologically(b, a))
  .map((entry, index) => ({ ...entry, isLatest: index === 0 }));

// Attach catalog deltas by walking from the oldest known snapshot forward.
const chronologicalEntries = [...entries].sort(compareChronologically);
let previousKnownCount = null;
for (const entry of chronologicalEntries) {
  if (entry.toolCount != null) {
    entry.toolDelta = previousKnownCount == null ? null : entry.toolCount - previousKnownCount;
    previousKnownCount = entry.toolCount;
  } else {
    entry.toolDelta = null;
  }
}

const categoryMap = new Map();
for (const entry of entries) {
  const releaseCategories = new Set(entry.categories);
  for (const category of releaseCategories) {
    const current = categoryMap.get(category) ?? {
      name: category,
      releases: 0,
      toolsAdded: 0,
    };
    current.releases += 1;
    categoryMap.set(category, current);
  }

  const newToolCategories = new Set(entry.addedTools.flatMap((tool) => tool.categories));
  for (const category of newToolCategories) {
    const current = categoryMap.get(category) ?? {
      name: category,
      releases: 0,
      toolsAdded: 0,
    };
    current.toolsAdded += entry.addedTools.filter((tool) =>
      tool.categories.includes(category),
    ).length;
    categoryMap.set(category, current);
  }
}

const categories = [...categoryMap.values()].sort(
  (a, b) => b.releases - a.releases || b.toolsAdded - a.toolsAdded || a.name.localeCompare(b.name),
);

const toolCategoryMap = new Map();
for (const tool of toolsData) {
  for (const category of tool.categories ?? []) {
    toolCategoryMap.set(category, (toolCategoryMap.get(category) ?? 0) + 1);
  }
}
const toolCategories = [...toolCategoryMap.entries()]
  .map(([name, count]) => ({ name, count }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

const knownSnapshots = [...entries]
  .filter((entry) => entry.toolCount != null)
  .sort(compareChronologically);

const latestEntry = entries[0];
const latestVersionedEntry = entries.find((entry) => entry.isVersioned) ?? latestEntry;
const firstEntry = entries[entries.length - 1];
const versionedCount = entries.filter((entry) => entry.isVersioned).length;
const datedUpdateCount = entries.length - versionedCount;
const totalChanges = entries.reduce((total, entry) => total + entry.changeCount, 0);
const totalHighlights = entries.reduce((total, entry) => total + entry.highlightCount, 0);
const totalAddedTools = entries.reduce((total, entry) => total + entry.addedTools.length, 0);

const typeCounts = entries.reduce((counts, entry) => {
  counts[entry.type] = (counts[entry.type] ?? 0) + 1;
  return counts;
}, {});

const catalogGrowth = knownSnapshots.map((entry) => ({
  label: entry.version ?? entry.dateLabel,
  date: entry.date,
  dateLabel: entry.dateLabel,
  toolCount: entry.toolCount,
  delta: entry.toolDelta,
  isLatest: entry.isLatest,
}));

export const CHANGELOG_STATS = {
  releaseCount: entries.length,
  versionedCount,
  datedUpdateCount,
  totalChanges,
  totalHighlights,
  totalAddedTools,
  categoryCount: categories.length,
  currentCatalogCount: CURRENT_TOOL_COUNT,
  latestEntry,
  latestVersionedEntry,
  firstEntry,
  knownSnapshots,
  catalogGrowth,
  categories,
  toolCategories,
  typeCounts,
};

export const CHANGELOG_ENTRIES = entries;
