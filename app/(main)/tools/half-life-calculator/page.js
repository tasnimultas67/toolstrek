import { withToolMetadata } from "@/lib/toolMetadata";
import HalfLifeCalculator from "@/app/(main)/tools-compo/tools/half-life-calculator/HalfLifeCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/half-life-calculator");

export default function HalfLifeCalculatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/half-life-calculator"> <ToolStructuredData toolPath="/tools/half-life-calculator" /><HalfLifeCalculator /></ToolRouteExperienceServer></>;
}
