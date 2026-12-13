import { withToolMetadata } from "@/lib/toolMetadata";
import TipCalculator from "@/app/(main)/tools-compo/tools/TipCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/tip-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/tip-calculator"> <ToolStructuredData toolPath="/tools/tip-calculator" /><TipCalculator /></ToolRouteExperienceServer></>;
};

export default page;
