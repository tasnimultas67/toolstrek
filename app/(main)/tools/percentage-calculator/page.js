import { withToolMetadata } from "@/lib/toolMetadata";
import PercentageCalculator from "@/app/(main)/tools-compo/tools/PercentageCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/percentage-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/percentage-calculator"> <ToolStructuredData toolPath="/tools/percentage-calculator" /><div>
      <PercentageCalculator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
