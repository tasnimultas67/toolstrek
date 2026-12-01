import { withToolMetadata } from "@/lib/toolMetadata";
import AreaCalculator from "@/app/(main)/tools-compo/tools/shape-calculators/AreaCalculator";

const CANONICAL = "https://toolstrek.vercel.app/tools/area-calculator";

export const metadata = withToolMetadata("/tools/area-calculator", {
  title: "Area Calculator — Geometry, Perimeter & Units | ToolsTrek",
  description: "Calculate area for rectangles, circles, triangles, trapezoids and more. Convert square units, view dimension diagrams, include perimeter, and estimate material cost.",
  keywords: ["area calculator", "rectangle area calculator", "circle area calculator", "triangle area calculator", "shape area calculator", "square unit converter", "perimeter calculator", "area and cost estimator"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Area Calculator | ToolsTrek", description: "Calculate geometry area with unit conversion, optional perimeter and live diagrams.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Area Calculator | ToolsTrek", description: "Measure common 2D shapes and convert area units in a responsive geometry studio." },
});

export default function AreaCalculatorPage() {
  return <AreaCalculator />;
}
