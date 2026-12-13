import { withToolMetadata } from "@/lib/toolMetadata";
import { GDPCalculator } from "@/app/(main)/tools-compo/tools/calculator-studios/CalculatorStudios";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/gdp-calculator");

export default function GDPPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/gdp-calculator"> <ToolStructuredData toolPath="/tools/gdp-calculator" /><GDPCalculator /></ToolRouteExperienceServer></>;
}
