import { withToolMetadata } from "@/lib/toolMetadata";
import AreaCalculator from "@/app/(main)/tools-compo/tools/shape-calculators/AreaCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/area-calculator");

export default function AreaCalculatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/area-calculator"> <ToolStructuredData toolPath="/tools/area-calculator" /><AreaCalculator /></ToolRouteExperienceServer></>;
}
