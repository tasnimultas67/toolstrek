import { withToolMetadata } from "@/lib/toolMetadata";
import SleepCalculator from "@/app/(main)/tools-compo/tools/sleep-calculator/SleepCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/sleep-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/sleep-calculator"> <ToolStructuredData toolPath="/tools/sleep-calculator" /><SleepCalculator /></ToolRouteExperienceServer></>;
};

export default page;
