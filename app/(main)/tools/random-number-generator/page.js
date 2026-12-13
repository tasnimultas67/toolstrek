import { withToolMetadata } from "@/lib/toolMetadata";
import RandomNumberGenerator from "@/app/(main)/tools-compo/tools/RandomNumberGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/random-number-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/random-number-generator"> <ToolStructuredData toolPath="/tools/random-number-generator" /><div>
      <RandomNumberGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
