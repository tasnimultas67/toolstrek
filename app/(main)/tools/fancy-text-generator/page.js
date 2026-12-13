import { withToolMetadata } from "@/lib/toolMetadata";
import FancyTextGenerator from "@/app/(main)/tools-compo/tools/FancyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/fancy-text-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/fancy-text-generator"> <ToolStructuredData toolPath="/tools/fancy-text-generator" /><div>
      <FancyTextGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
