import { withToolMetadata } from "@/lib/toolMetadata";
import VideoToGifStudio from "@/app/(main)/tools-compo/tools/video-to-gif/VideoToGifStudio";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/video-to-gif");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/video-to-gif"> <ToolStructuredData toolPath="/tools/video-to-gif" /><div>
      <ToolPageShell>
        <VideoToGifStudio />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
