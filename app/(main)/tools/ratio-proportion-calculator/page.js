import { withToolMetadata } from "@/lib/toolMetadata";
import RatioProportionCalculator from "@/app/(main)/tools-compo/tools/ratio-proportion-calculator/RatioProportionCalculator";

const CANONICAL = "https://toolstrek.vercel.app/tools/ratio-proportion-calculator";

export const metadata = withToolMetadata("/tools/ratio-proportion-calculator", {
  title: "Ratio & Proportion Calculator — Solve Missing Terms | ToolsTrek",
  description: "Solve a proportion for any missing term, simplify both ratios, compare cross-products, set a tolerance, and view a live proportional diagram.",
  keywords: ["ratio calculator", "proportion calculator", "solve proportions", "equivalent ratios", "missing ratio term", "ratio simplifier", "cross multiplication calculator", "scale ratio tool"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Ratio & Proportion Calculator | ToolsTrek", description: "Find missing terms in equivalent ratios with simplified results and visual comparisons.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Ratio & Proportion Calculator | ToolsTrek", description: "Solve proportions, check equivalent ratios and see the result in a live diagram." },
});

export default function RatioProportionCalculatorPage() {
  return <RatioProportionCalculator />;
}
