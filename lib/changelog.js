import { changelogData } from "./changelogData";

const recentEntries = [
  {
    id: "web-first-tools",
    date: "2026-12-06",
    dateLabel: "December 6, 2026",
    categories: ["Website", "Documentation"],
    title: "A clearer focus on browser-based tools",
    summary:
      "ToolsTrek is focused on the free tools available in the browser. The website, project documentation, and FAQs now reflect that direction.",
    changes: [
      {
        type: "Updated",
        items: [
          "Focused the website experience on ToolsTrek’s free browser-based tools.",
          "Updated the README and FAQ to explain the web-based project.",
          "Kept the changelog accessible from the website footer.",
          "Introduced a concise release history with expandable details.",
        ],
      },
    ],
  },
  {
    id: "december-tool-refinements",
    date: "2026-12-05",
    dateLabel: "December 2–5, 2026",
    categories: ["New Tools", "Improvements"],
    title: "A new cube solver and more consistent tool pages",
    summary:
      "December brought a Rubik’s Cube solver and a round of improvements that make tool pages more consistent, responsive, and reliable.",
    changes: [
      {
        type: "Added",
        items: [
          "Added a Rubik’s Cube solver and related cube tools.",
        ],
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
    date: "2026-11-30",
    dateLabel: "November 25–30, 2026",
    categories: ["New Tools", "Improvements"],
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
    date: "2026-11-10",
    dateLabel: "November 2–10, 2026",
    categories: ["New Tools"],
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
    date: "2026-10-25",
    dateLabel: "October 24–25, 2026",
    categories: ["Platform", "Design", "Offline"],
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

const historicalEntries = changelogData.map((entry) => ({
  ...entry,
  id: entry.version,
  date: entry.isoDate,
  dateLabel: entry.date,
}));

export const CHANGELOG_ENTRIES = [...recentEntries, ...historicalEntries];
