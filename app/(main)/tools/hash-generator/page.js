import { withToolMetadata } from "@/lib/toolMetadata";
import HashGenerator from "@/app/(main)/tools-compo/tools/HashGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/hash-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/hash-generator"> <ToolStructuredData toolPath="/tools/hash-generator" /><div>
      <HashGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
