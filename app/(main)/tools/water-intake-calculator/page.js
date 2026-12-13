import { withToolMetadata } from "@/lib/toolMetadata";
import WaterIntakeCalculator from "@/app/(main)/tools-compo/tools/WaterIntakeCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/water-intake-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/water-intake-calculator"> <ToolStructuredData toolPath="/tools/water-intake-calculator" /><WaterIntakeCalculator /></ToolRouteExperienceServer></>;
};

export default page;
