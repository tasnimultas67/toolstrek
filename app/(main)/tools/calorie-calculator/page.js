import { withToolMetadata } from "@/lib/toolMetadata";
import CalorieCalculator from "@/app/(main)/tools-compo/tools/CalorieCalculator";

const CANONICAL = "https://toolstrek.vercel.app/tools/calorie-calculator";
export const metadata = withToolMetadata("/tools/calorie-calculator", {
  alternates: { canonical: CANONICAL },
  title: "Calorie Calculator & Daily Energy Estimate | ToolsTrek",
  description: "Estimate resting energy, maintenance calories, customizable daily targets, and macro grams using metric or imperial measurements and adjustable equations.",
  keywords: ["calorie calculator", "TDEE calculator", "BMR calculator", "daily calorie needs", "macro calculator", "Mifflin St Jeor calculator"],
  openGraph: { title: "Calorie Calculator & Daily Energy Estimate | ToolsTrek", description: "Customize an estimated daily calorie target and macro distribution.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Calorie Calculator | ToolsTrek", description: "Estimate daily energy needs with flexible inputs and goals." },
});

export default function CalorieCalculatorPage() {
  return <CalorieCalculator />;
}
