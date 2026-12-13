import { withToolMetadata } from "@/lib/toolMetadata";
import { BandwidthCalculator } from "@/app/(main)/tools-compo/tools/calculator-studios/CalculatorStudios";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/bandwidth-calculator");

export default function BandwidthPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/bandwidth-calculator"> <ToolStructuredData toolPath="/tools/bandwidth-calculator" /><BandwidthCalculator /></ToolRouteExperienceServer></>;
}
