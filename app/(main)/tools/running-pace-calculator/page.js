import { withToolMetadata } from "@/lib/toolMetadata";
import RunningPaceCalculator from "@/app/(main)/tools-compo/tools/RunningPaceCalculator";

const CANONICAL = "https://toolstrek.vercel.app/tools/running-pace-calculator";
export const metadata = withToolMetadata("/tools/running-pace-calculator", {
  alternates: { canonical: CANONICAL },
  title: "Running Pace Calculator, Splits & Race Predictor | ToolsTrek",
  description: "Calculate running pace and speed, plan even-pace checkpoints, and project 5K, 10K, half-marathon, and marathon times in kilometers or miles.",
  keywords: ["running pace calculator", "pace per km", "pace per mile", "race time predictor", "running split calculator", "5k pace calculator"],
  openGraph: { title: "Running Pace Calculator, Splits & Race Predictor | ToolsTrek", description: "Calculate running pace, splits, speed, and editable race projections.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Running Pace Calculator | ToolsTrek", description: "Calculate pace and plan race splits in km or miles." },
});

export default function RunningPaceCalculatorPage() {
  return <RunningPaceCalculator />;
}
