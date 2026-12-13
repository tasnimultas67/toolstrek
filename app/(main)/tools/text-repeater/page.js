import { withToolMetadata } from "@/lib/toolMetadata";
import TextRepeater from "@/app/(main)/tools-compo/tools/TextRepeater";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/text-repeater");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/text-repeater"> <ToolStructuredData toolPath="/tools/text-repeater" /><div>
      <TextRepeater />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
