import { withToolMetadata } from "@/lib/toolMetadata";
import StaircaseCalculator from "@/app/(main)/tools-compo/tools/home-project-calculators/StaircaseCalculator";

const CANONICAL = "https://toolstrek.vercel.app/tools/staircase-calculator";

export const metadata = withToolMetadata("/tools/staircase-calculator", {
  title: "Staircase Calculator — Rise, Run & Code Checks | ToolsTrek",
  description: "Lay out an equal-riser stair flight from floor-to-floor height. Calculate risers, treads, total run, pitch and stringer length, with scoped dimensional checks for IRC, IBC, UK Part K and BNBC 2020.",
  keywords: ["staircase calculator", "stair calculator", "stair rise and run calculator", "stair riser calculator", "stair tread calculator", "stair pitch calculator", "IRC stair calculator", "IBC stair calculator", "UK Part K stairs", "BNBC stair calculator"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Staircase Calculator | ToolsTrek", description: "Calculate stair risers, treads, run and pitch with a visual profile and code dimensional screen.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Staircase Calculator | ToolsTrek", description: "Plan a stair flight and review scoped IRC, IBC, UK Part K or BNBC dimensions." },
});

export default function StaircaseCalculatorPage() {
  return <StaircaseCalculator />;
}
