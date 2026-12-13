import { withToolMetadata } from "@/lib/toolMetadata";
import IPChecker from "@/app/(main)/tools-compo/tools/IPChecker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/ip-checker");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/ip-checker"> <ToolStructuredData toolPath="/tools/ip-checker" /><IPChecker /></ToolRouteExperienceServer></>;
};

export default page;
