import { withToolMetadata } from "@/lib/toolMetadata";
import TileCalculator from "@/app/(main)/tools-compo/tools/home-project-calculators/TileCalculator";

const CANONICAL = "https://toolstrek.vercel.app/tools/tile-calculator";

export const metadata = withToolMetadata("/tools/tile-calculator", {
  title: "Tile Calculator — Tiles, Boxes, Grout & Cost | ToolsTrek",
  description: "Calculate tile quantities for floors, one wall or all room walls. Customize tile size, grout joint, layout, waste, boxes and price, with a grout estimate in metric or imperial units.",
  keywords: ["tile calculator", "floor tile calculator", "wall tile calculator", "how many tiles do I need", "tile box calculator", "tile waste calculator", "grout calculator", "tile cost calculator", "tile quantity estimator", "room tile planner"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Tile Calculator | ToolsTrek", description: "Plan tile quantities, cartons, grout and material cost for floor and wall projects.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Tile Calculator | ToolsTrek", description: "Estimate tile boxes, grout and project material cost from room dimensions." },
});

export default function TileCalculatorPage() {
  return <TileCalculator />;
}
