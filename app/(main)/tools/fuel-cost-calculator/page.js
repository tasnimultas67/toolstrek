import { withToolMetadata } from "@/lib/toolMetadata";
import FuelCostCalculator from "@/app/(main)/tools-compo/tools/fuel-cost-calculator/FuelCostCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/fuel-cost-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/fuel-cost-calculator"> <ToolStructuredData toolPath="/tools/fuel-cost-calculator" /><div>
      <FuelCostCalculator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
