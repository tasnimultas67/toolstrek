import { withToolMetadata } from "@/lib/toolMetadata";
import SavingsCalculator from "@/app/(main)/tools-compo/tools/savings-calculator/SavingsCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/savings-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/savings-calculator"> <ToolStructuredData toolPath="/tools/savings-calculator" /><SavingsCalculator /></ToolRouteExperienceServer></>;
};

export default page;
