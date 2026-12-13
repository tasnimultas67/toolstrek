import { withToolMetadata } from "@/lib/toolMetadata";
import VoiceRecorderStudio from "@/app/(main)/tools-compo/tools/voice-recorder/VoiceRecorderStudio";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/voice-recorder");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/voice-recorder"> <ToolStructuredData toolPath="/tools/voice-recorder" /><div>
      <ToolPageShell>
        <VoiceRecorderStudio />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
