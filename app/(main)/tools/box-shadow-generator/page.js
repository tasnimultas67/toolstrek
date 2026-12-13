import { withToolMetadata } from "@/lib/toolMetadata";
import BoxShadowGenerator from "@/app/(main)/tools-compo/tools/BoxShadowGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/box-shadow-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/box-shadow-generator"> <ToolStructuredData toolPath="/tools/box-shadow-generator" /><div>
      {/* Structured data for SEO */}
      <BoxShadowGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
