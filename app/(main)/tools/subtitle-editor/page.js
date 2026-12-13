import { withToolMetadata } from "@/lib/toolMetadata";
import SubtitleEditor from "@/app/(main)/tools-compo/tools/subtitle-editor/SubtitleEditor";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/subtitle-editor");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/subtitle-editor"> <ToolStructuredData toolPath="/tools/subtitle-editor" /><div>
      <ToolPageShell>
        <SubtitleEditor />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
