import { withToolMetadata } from "@/lib/toolMetadata";
import MetadataViewer from "@/app/(main)/tools-compo/tools/MetadataViewer";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/view-metadata");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/view-metadata"> <ToolStructuredData toolPath="/tools/view-metadata" /><ToolPageShell>
      <MetadataViewer />
    </ToolPageShell></ToolRouteExperienceServer></>
  );
};

export default page;
