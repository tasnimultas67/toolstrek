import { withToolMetadata } from "@/lib/toolMetadata";
import BraSizeCalculator from "@/app/(main)/tools-compo/tools/BraSizeCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/bra-size-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/bra-size-calculator"> <ToolStructuredData toolPath="/tools/bra-size-calculator" /><BraSizeCalculator /></ToolRouteExperienceServer></>;
};

export default page;
