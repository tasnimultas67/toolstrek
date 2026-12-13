import { withToolMetadata } from "@/lib/toolMetadata";
import SubnetCalculator from "@/app/(main)/tools-compo/tools/SubnetCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/subnet-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/subnet-calculator"> <ToolStructuredData toolPath="/tools/subnet-calculator" /><div>
      <SubnetCalculator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
