import { withToolMetadata } from "@/lib/toolMetadata";
import TimezoneClock from "@/app/(main)/tools-compo/tools/TimezoneClock";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/timezone-clock");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/timezone-clock"> <ToolStructuredData toolPath="/tools/timezone-clock" /><div>
      {/* Structured data for SEO */}
      <TimezoneClock />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
