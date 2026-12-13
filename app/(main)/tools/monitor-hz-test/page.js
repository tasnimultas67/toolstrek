import { withToolMetadata } from "@/lib/toolMetadata";
import MonitorHzTest from "@/app/(main)/tools-compo/tools/MonitorHzTest";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/monitor-hz-test");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/monitor-hz-test"> <ToolStructuredData toolPath="/tools/monitor-hz-test" /><div>
      <MonitorHzTest />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
