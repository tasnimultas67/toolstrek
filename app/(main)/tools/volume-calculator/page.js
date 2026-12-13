import { withToolMetadata } from "@/lib/toolMetadata";
import VolumeCalculator from "@/app/(main)/tools-compo/tools/shape-calculators/VolumeCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/volume-calculator");

export default function VolumeCalculatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/volume-calculator"> <ToolStructuredData toolPath="/tools/volume-calculator" /><VolumeCalculator /></ToolRouteExperienceServer></>;
}
