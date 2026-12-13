import { withToolMetadata } from "@/lib/toolMetadata";
import ZodiacSignCalculator from "@/app/(main)/tools-compo/tools/ZodiacSignCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/zodiac-sign-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/zodiac-sign-calculator"> <ToolStructuredData toolPath="/tools/zodiac-sign-calculator" /><ZodiacSignCalculator /></ToolRouteExperienceServer></>;
};

export default page;
