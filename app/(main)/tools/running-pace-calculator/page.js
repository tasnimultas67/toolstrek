import { withToolMetadata } from "@/lib/toolMetadata";
import RunningPaceCalculator from "@/app/(main)/tools-compo/tools/RunningPaceCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/running-pace-calculator");

export default function RunningPaceCalculatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/running-pace-calculator"> <ToolStructuredData toolPath="/tools/running-pace-calculator" /><RunningPaceCalculator /></ToolRouteExperienceServer></>;
}
