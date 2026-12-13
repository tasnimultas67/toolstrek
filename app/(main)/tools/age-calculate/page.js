import { withToolMetadata } from "@/lib/toolMetadata";
import { AgeCal } from "@/app/(main)/tools-compo/AgeCal";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/age-calculate");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/age-calculate"> <ToolStructuredData toolPath="/tools/age-calculate" /><AgeCal /></ToolRouteExperienceServer></>;
};

export default page;
