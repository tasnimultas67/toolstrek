import { withToolMetadata } from "@/lib/toolMetadata";
import RemoveMetadata from "@/app/(main)/tools-compo/tools/RemoveMetadata";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/remove-metadata");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/remove-metadata"> <ToolStructuredData toolPath="/tools/remove-metadata" /><div>
      {/* Structured data for SEO */}
      <RemoveMetadata />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
