import { withToolMetadata } from "@/lib/toolMetadata";
import WhiteNoiseGenerator from "@/app/(main)/tools-compo/tools/WhiteNoiseGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/white-noise-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/white-noise-generator"> <ToolStructuredData toolPath="/tools/white-noise-generator" /><div>
      <WhiteNoiseGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
