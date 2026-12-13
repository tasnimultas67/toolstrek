import { withToolMetadata } from "@/lib/toolMetadata";
import MetadataEditor from "@/app/(main)/tools-compo/tools/MetadataEditor";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/edit-metadata");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/edit-metadata"> <ToolStructuredData toolPath="/tools/edit-metadata" /><ToolPageShell>
      <MetadataEditor />
    </ToolPageShell></ToolRouteExperienceServer></>
  );
};

export default page;
