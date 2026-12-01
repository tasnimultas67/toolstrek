import { withToolMetadata } from "@/lib/toolMetadata";
import CssFlexboxGenerator from "@/app/(main)/tools-compo/tools/CssFlexboxGenerator";

const CANONICAL = "https://toolstrek.vercel.app/tools/css-flexbox-generator";

export const metadata = withToolMetadata("/tools/css-flexbox-generator", {
  title: "CSS Flexbox Generator — Live Flex Layout Builder | ToolsTrek",
  description: "Create responsive CSS Flexbox layouts with a live preview. Customize container alignment, wrapping, gaps, breakpoints, and each item’s flex behavior, then export CSS, SCSS, Tailwind or Bootstrap 5.",
  keywords: ["css flexbox generator", "flexbox layout generator", "flexbox playground", "flexbox visualizer", "css flex generator", "flex grow calculator", "flexbox responsive layout", "tailwind flexbox generator", "bootstrap flexbox generator", "css layout tools"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "CSS Flexbox Generator | ToolsTrek", description: "Design responsive Flexbox layouts visually and export framework-ready code.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "CSS Flexbox Generator | ToolsTrek", description: "Build and export responsive Flexbox layouts with a live preview." },
});

export default function CssFlexboxGeneratorPage() {
  return <CssFlexboxGenerator />;
}
