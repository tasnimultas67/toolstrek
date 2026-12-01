import { withToolMetadata } from "@/lib/toolMetadata";
import ScientificCalculator from "@/app/(main)/tools-compo/tools/scientific-calculator/ScientificCalculator";

const CANONICAL = "https://toolstrek.vercel.app/tools/scientific-calculator";

export const metadata = withToolMetadata("/tools/scientific-calculator", {
  title: "Scientific Calculator — Functions, Trig & Graphs | ToolsTrek",
  description: "Evaluate trigonometric functions, powers, roots, logarithms and factorials in a private browser-based scientific calculator. Save history, use memory, and graph expressions containing x.",
  keywords: ["scientific calculator", "online scientific calculator", "trigonometric calculator", "logarithm calculator", "function graph calculator", "scientific calculator with steps", "degree radian calculator", "factorial calculator"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Scientific Calculator | ToolsTrek", description: "Calculate scientific expressions with angle modes, memory, history and live function graphs.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Scientific Calculator | ToolsTrek", description: "A client-side scientific calculator with trigonometry, functions and graphing." },
});

export default function ScientificCalculatorPage() {
  return <ScientificCalculator />;
}
