import { withToolMetadata } from "@/lib/toolMetadata";
import VatCalculator from "@/app/(main)/tools-compo/tools/vat-calculator/VatCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/vat-gst-calculator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/vat-gst-calculator"> <ToolStructuredData toolPath="/tools/vat-gst-calculator" /><VatCalculator /></ToolRouteExperienceServer></>;
};

export default page;
