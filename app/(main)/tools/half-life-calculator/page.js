import { withToolMetadata } from "@/lib/toolMetadata";
import HalfLifeCalculator from "@/app/(main)/tools-compo/tools/half-life-calculator/HalfLifeCalculator";

const CANONICAL = "https://toolstrek.vercel.app/tools/half-life-calculator";

export const metadata = withToolMetadata("/tools/half-life-calculator", {
  title: "Half Life Calculator — Exponential Decay & Target Time | ToolsTrek",
  description: "Model half-life decay with custom amount and time units. Calculate remaining amount, decay constant and time to a target, and inspect a live exponential-decay curve.",
  keywords: ["half life calculator", "half-life decay calculator", "exponential decay calculator", "radioactive decay formula", "remaining amount calculator", "decay constant calculator", "time to half life calculator", "half life graph"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Half Life Calculator | ToolsTrek", description: "Calculate exponential decay, remaining amounts and target time with an interactive curve.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Half Life Calculator | ToolsTrek", description: "Explore half-life decay with flexible time units, target calculations and a live graph." },
});

export default function HalfLifeCalculatorPage() {
  return <HalfLifeCalculator />;
}
