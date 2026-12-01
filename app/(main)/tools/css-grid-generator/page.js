import { withToolMetadata } from "@/lib/toolMetadata";
import CssGridGenerator from "@/app/(main)/tools-compo/tools/CssGridGenerator";

const CANONICAL = "https://toolstrek.vercel.app/tools/css-grid-generator";

export const metadata = withToolMetadata("/tools/css-grid-generator", {
  alternates: { canonical: CANONICAL },
  title: "CSS Grid Generator — Responsive CSS, Tailwind & Bootstrap | ToolsTrek",
  description: "Build responsive CSS Grid layouts with a live preview. Set rows, columns, and gaps, add grid items, drag to reposition, resize across tracks, and export HTML plus CSS, Tailwind, Bootstrap 5, or SCSS.",
  keywords: [
    "css grid generator",
    "drag and drop css grid generator",
    "css grid layout generator",
    "css grid item placement",
    "grid layout editor",
    "grid template columns generator",
    "responsive grid generator",
    "tailwind css grid generator",
    "bootstrap grid generator",
    "css grid builder",
    "css grid playground",
    "grid layout maker",
    "css grid code generator",
    "web design tools",
    "ToolsTrek",
  ],
  openGraph: {
    title: "CSS Grid Generator — Responsive CSS, Tailwind & Bootstrap | ToolsTrek",
    description: "Design responsive grid layouts visually, place and resize items, and export production-ready HTML plus CSS, Tailwind, Bootstrap 5, or SCSS.",
    url: CANONICAL,
    siteName: "ToolsTrek",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CSS Grid Generator | ToolsTrek",
    description: "Create CSS Grid layouts with drag-and-drop placement, resize handles, and copy-ready framework code.",
  },
});

export default function CssGridGeneratorPage() {
  return <CssGridGenerator />;
}
