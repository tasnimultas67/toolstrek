import { withToolMetadata } from "@/lib/toolMetadata";
import { ElectricityCalculator } from "@/app/(main)/tools-compo/tools/calculator-studios/CalculatorStudios";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/electricity-calculator");

export default function ElectricityPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/electricity-calculator"> <ToolStructuredData toolPath="/tools/electricity-calculator" /><ElectricityCalculator /></ToolRouteExperienceServer></>;
}
