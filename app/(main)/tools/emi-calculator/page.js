import { withToolMetadata } from "@/lib/toolMetadata";
import EMICalculator from "@/app/(main)/tools-compo/tools/EMICalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/emi-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/emi-calculator"> <ToolStructuredData toolPath="/tools/emi-calculator" /><EMICalculator /></ToolRouteExperienceServer></>;
};

export default page;
