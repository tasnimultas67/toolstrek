import { withToolMetadata } from "@/lib/toolMetadata";
import VideoTrimmer from "@/app/(main)/tools-compo/tools/video-trimmer/VideoTrimmer";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/video-trimmer");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/video-trimmer"> <ToolStructuredData toolPath="/tools/video-trimmer" /><div>
      <ToolPageShell>
        <VideoTrimmer />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
