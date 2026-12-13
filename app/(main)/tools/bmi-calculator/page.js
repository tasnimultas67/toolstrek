import { withToolMetadata } from "@/lib/toolMetadata";
import BMICal from "@/app/(main)/tools-compo/tools/BMICal";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/bmi-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/bmi-calculator"> <ToolStructuredData toolPath="/tools/bmi-calculator" /><BMICal /></ToolRouteExperienceServer></>;
};

export default page;
