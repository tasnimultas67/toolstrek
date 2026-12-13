import { withToolMetadata } from "@/lib/toolMetadata";
import SvgConverter from "@/app/(main)/tools-compo/tools/SvgConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

// Metadata for SEO
export const metadata = withToolMetadata("/tools/svg-converter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/svg-converter"> <ToolStructuredData toolPath="/tools/svg-converter" /><div>
      <SvgConverter />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
