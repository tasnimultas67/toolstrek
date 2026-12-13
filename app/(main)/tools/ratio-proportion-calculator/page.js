import { withToolMetadata } from "@/lib/toolMetadata";
import RatioProportionCalculator from "@/app/(main)/tools-compo/tools/ratio-proportion-calculator/RatioProportionCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/ratio-proportion-calculator");

export default function RatioProportionCalculatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/ratio-proportion-calculator"> <ToolStructuredData toolPath="/tools/ratio-proportion-calculator" /><RatioProportionCalculator /></ToolRouteExperienceServer></>;
}
