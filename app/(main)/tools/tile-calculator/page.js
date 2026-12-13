import { withToolMetadata } from "@/lib/toolMetadata";
import TileCalculator from "@/app/(main)/tools-compo/tools/home-project-calculators/TileCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/tile-calculator");

export default function TileCalculatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/tile-calculator"> <ToolStructuredData toolPath="/tools/tile-calculator" /><TileCalculator /></ToolRouteExperienceServer></>;
}
