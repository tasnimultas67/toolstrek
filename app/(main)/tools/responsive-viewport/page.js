import { withToolMetadata } from "@/lib/toolMetadata";
import ResponsiveViewport from "@/app/(main)/tools-compo/tools/ResponsiveViewport";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/responsive-viewport");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/responsive-viewport"> <ToolStructuredData toolPath="/tools/responsive-viewport" /><div>
      <ResponsiveViewport />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
