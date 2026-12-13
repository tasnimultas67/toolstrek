import { withToolMetadata } from "@/lib/toolMetadata";
import ScreenRecorder from "@/app/(main)/tools-compo/tools/screen-recorder/ScreenRecorder";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/screen-recorder");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/screen-recorder"> <ToolStructuredData toolPath="/tools/screen-recorder" /><div>
      <ToolPageShell>
        <ScreenRecorder />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
