import { withToolMetadata } from "@/lib/toolMetadata";
import PaintCalculator from "@/app/(main)/tools-compo/tools/home-project-calculators/PaintCalculator";

const CANONICAL = "https://toolstrek.vercel.app/tools/paint-calculator";

export const metadata = withToolMetadata("/tools/paint-calculator", {
  title: "Paint Calculator — Room Paint & Tin Planner | ToolsTrek",
  description: "Estimate paint and primer for room walls and ceilings. Deduct doors and windows, set coats, coverage and waste, then find a price-aware mix of paint tins in litres or US gallons.",
  keywords: ["paint calculator", "room paint calculator", "how much paint do I need", "paint coverage calculator", "paint and primer calculator", "paint tin calculator", "paint gallons calculator", "paint litres calculator", "wall paint estimator", "ceiling paint calculator"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Paint Calculator | ToolsTrek", description: "Estimate paint and primer with adjustable room dimensions, coats, coverage and a price-aware tin mix.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Paint Calculator | ToolsTrek", description: "Estimate room paint in litres or gallons and plan the tins to buy." },
});

export default function PaintCalculatorPage() {
  return <PaintCalculator />;
}
