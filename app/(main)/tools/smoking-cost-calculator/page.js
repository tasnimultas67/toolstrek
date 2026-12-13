import { withToolMetadata } from "@/lib/toolMetadata";
import SmokingCostCalculator from "@/app/(main)/tools-compo/tools/SmokingCostCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/smoking-cost-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/smoking-cost-calculator"> <ToolStructuredData toolPath="/tools/smoking-cost-calculator" /><SmokingCostCalculator /></ToolRouteExperienceServer></>;
};

export default page;
