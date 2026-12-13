import { withToolMetadata } from "@/lib/toolMetadata";
import ScientificCalculator from "@/app/(main)/tools-compo/tools/scientific-calculator/ScientificCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/scientific-calculator");

export default function ScientificCalculatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/scientific-calculator"> <ToolStructuredData toolPath="/tools/scientific-calculator" /><ScientificCalculator /></ToolRouteExperienceServer></>;
}
