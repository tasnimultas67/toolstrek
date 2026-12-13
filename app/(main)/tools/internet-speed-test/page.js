import { withToolMetadata } from "@/lib/toolMetadata";
import InternetSpeedTest from "@/app/(main)/tools-compo/tools/InternetSpeedTest";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/internet-speed-test");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/internet-speed-test"> <ToolStructuredData toolPath="/tools/internet-speed-test" /><div>
      <InternetSpeedTest />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
