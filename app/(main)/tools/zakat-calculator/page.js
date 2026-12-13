import { withToolMetadata } from "@/lib/toolMetadata";
import ZakatCalculator from "@/app/(main)/tools-compo/tools/ZakatCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/zakat-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/zakat-calculator"> <ToolStructuredData toolPath="/tools/zakat-calculator" /><ZakatCalculator /></ToolRouteExperienceServer></>;
};

export default page;
