import { withToolMetadata } from "@/lib/toolMetadata";
import SequencePatternExplorer from "@/app/(main)/tools-compo/tools/sequence-pattern-explorer/SequencePatternExplorer";

const CANONICAL = "https://toolstrek.vercel.app/tools/sequence-pattern-explorer";

export const metadata = withToolMetadata("/tools/sequence-pattern-explorer", {
  title: "Sequence Pattern Explorer — Extend Number Sequences | ToolsTrek",
  description: "Detect arithmetic, geometric, Fibonacci-like and finite-difference sequence patterns. Generate future terms with a live chart, difference table, configurable models and step-by-step working.",
  keywords: ["sequence pattern explorer", "number sequence generator", "sequence solver with steps", "arithmetic sequence generator", "geometric sequence generator", "finite difference table", "Fibonacci sequence explorer", "number pattern finder"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Sequence Pattern Explorer | ToolsTrek", description: "Find sequence patterns, explore finite differences and extend number sequences with a live chart.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Sequence Pattern Explorer | ToolsTrek", description: "Explore arithmetic, geometric, Fibonacci-like and polynomial sequences with visible working." },
});

export default function SequencePatternExplorerPage() {
  return <SequencePatternExplorer />;
}
