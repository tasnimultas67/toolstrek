import { withToolMetadata } from "@/lib/toolMetadata";
import RemoveDuplicateLines from "@/app/(main)/tools-compo/tools/RemoveDuplicateLines";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/remove-duplicate-lines");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/remove-duplicate-lines"> <ToolStructuredData toolPath="/tools/remove-duplicate-lines" /><div>
      <RemoveDuplicateLines />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
