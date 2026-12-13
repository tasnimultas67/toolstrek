import { withToolMetadata } from "@/lib/toolMetadata";
import ColorConverter from "@/app/(main)/tools-compo/tools/ColorConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/color-converter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/color-converter"> <ToolStructuredData toolPath="/tools/color-converter" /><div>
      {/* Structured data for SEO */}
      <ColorConverter />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
