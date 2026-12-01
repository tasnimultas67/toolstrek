import { withToolMetadata } from "@/lib/toolMetadata";
import NutritionCalculator from "@/app/(main)/tools-compo/tools/NutritionCalculator";

const CANONICAL = "https://toolstrek.vercel.app/tools/nutrition-calculator";
export const metadata = withToolMetadata("/tools/nutrition-calculator", {
  alternates: { canonical: CANONICAL },
  title: "Nutrition Calculator & Meal Macro Planner | ToolsTrek",
  description: "Calculate meal calories, protein, carbohydrates, fat, fiber, sugar, and sodium from editable ingredients. Scale portions, set comparison targets, and export a nutrition summary.",
  keywords: ["nutrition calculator", "meal nutrition calculator", "macro calculator", "food nutrition tracker", "meal calorie calculator"],
  openGraph: { title: "Nutrition Calculator & Meal Macro Planner | ToolsTrek", description: "Build a customizable meal nutrition panel and scale it by serving.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Nutrition Calculator | ToolsTrek", description: "Calculate meal nutrition from editable ingredients and portions." },
});

export default function NutritionCalculatorPage() {
  return <NutritionCalculator />;
}
