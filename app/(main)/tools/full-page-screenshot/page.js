import { withToolMetadata } from "@/lib/toolMetadata";
import FullPageScreenshot from "@/app/(main)/tools-compo/tools/FullPageScreenshot";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/full-page-screenshot");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/full-page-screenshot"> <ToolStructuredData toolPath="/tools/full-page-screenshot" /><div>
      <FullPageScreenshot />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
