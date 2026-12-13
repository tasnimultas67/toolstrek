import { withToolMetadata } from "@/lib/toolMetadata";
import DiscountCalculator from "@/app/(main)/tools-compo/tools/DiscountCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/discount-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/discount-calculator"> <ToolStructuredData toolPath="/tools/discount-calculator" /><DiscountCalculator /></ToolRouteExperienceServer></>;
};

export default page;
