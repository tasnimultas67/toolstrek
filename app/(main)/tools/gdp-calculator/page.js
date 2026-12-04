import { withToolMetadata } from "@/lib/toolMetadata";
import { GDPCalculator } from "@/app/(main)/tools-compo/tools/calculator-studios/CalculatorStudios";

const CANONICAL = "https://toolstrek.vercel.app/tools/gdp-calculator";

export const metadata = withToolMetadata("/tools/gdp-calculator", {
  title: "GDP Calculator — Expenditure Method & GDP per Capita | ToolsTrek",
  description: "Estimate gross domestic product with the expenditure approach: consumption, investment, government spending and net exports. Start with Bangladeshi taka and crore, or choose another currency and calculate optional GDP per capita.",
  keywords: ["GDP calculator", "gross domestic product calculator", "GDP expenditure approach", "GDP per capita calculator", "nominal GDP formula", "Bangladesh GDP calculator", "BDT GDP calculator", "GDP equation C I G X M"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "GDP Calculator | ToolsTrek", description: "Estimate GDP from expenditure components, with a Bangladesh-first BDT and crore setup plus GDP per capita.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "GDP Calculator | ToolsTrek", description: "Calculate GDP with the expenditure method and optional GDP per capita." },
});

export default function GDPPage() {
  return <GDPCalculator />;
}
