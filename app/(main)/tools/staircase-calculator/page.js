import { withToolMetadata } from "@/lib/toolMetadata";
import StaircaseCalculator from "@/app/(main)/tools-compo/tools/home-project-calculators/StaircaseCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/staircase-calculator");

export default function StaircaseCalculatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/staircase-calculator"> <ToolStructuredData toolPath="/tools/staircase-calculator" /><StaircaseCalculator /></ToolRouteExperienceServer></>;
}
