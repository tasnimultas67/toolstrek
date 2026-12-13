import { withToolMetadata } from "@/lib/toolMetadata";
import PaintCalculator from "@/app/(main)/tools-compo/tools/home-project-calculators/PaintCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/paint-calculator");

export default function PaintCalculatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/paint-calculator"> <ToolStructuredData toolPath="/tools/paint-calculator" /><PaintCalculator /></ToolRouteExperienceServer></>;
}
