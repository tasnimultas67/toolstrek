import { withToolMetadata } from "@/lib/toolMetadata";
import TextAnalyzerHub from "@/app/(main)/tools-compo/tools/TextAnalyzerHub";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/text-analyzer-hub");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/text-analyzer-hub"> <ToolStructuredData toolPath="/tools/text-analyzer-hub" /><TextAnalyzerHub /></ToolRouteExperienceServer></>;
};

export default page;
