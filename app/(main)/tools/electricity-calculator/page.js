import { withToolMetadata } from "@/lib/toolMetadata";
import { ElectricityCalculator } from "@/app/(main)/tools-compo/tools/calculator-studios/CalculatorStudios";

const CANONICAL = "https://toolstrek.vercel.app/tools/electricity-calculator";

export const metadata = withToolMetadata("/tools/electricity-calculator", {
  title: "Electricity Calculator — kWh Usage & Bill Estimate | ToolsTrek",
  description: "Estimate appliance electricity use in kWh and calculate an energy bill from watts, daily hours, billing days and your own tariff. Defaults to BDT display for Bangladesh without preloading a tariff.",
  keywords: ["electricity calculator", "electricity bill calculator", "kWh calculator", "energy consumption calculator", "appliance cost calculator", "power usage calculator", "Bangladesh electricity bill estimate", "BDT electricity calculator"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Electricity Calculator | ToolsTrek", description: "Estimate kWh consumption and electricity costs using your own tariff and billing period.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Electricity Calculator | ToolsTrek", description: "Calculate appliance energy usage, kWh and an estimated bill." },
});

export default function ElectricityPage() {
  return <ElectricityCalculator />;
}
