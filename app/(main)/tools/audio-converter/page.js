import { withToolMetadata } from "@/lib/toolMetadata";
import AudioConverter from "@/app/(main)/tools-compo/tools/AudioConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/audio-converter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/audio-converter"> <ToolStructuredData toolPath="/tools/audio-converter" /><div>
      <AudioConverter />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;