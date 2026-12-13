import { withToolMetadata } from "@/lib/toolMetadata";
import AvifConverter from "@/app/(main)/tools-compo/tools/AvifConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/avif-converter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/avif-converter"> <ToolStructuredData toolPath="/tools/avif-converter" /><div>
      <AvifConverter />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
