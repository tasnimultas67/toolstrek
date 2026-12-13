import { withToolMetadata } from "@/lib/toolMetadata";
import WheelSpinner from "@/app/(main)/tools-compo/tools/wheel-spinner/WheelSpinner";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/wheel-spinner");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/wheel-spinner"> <ToolStructuredData toolPath="/tools/wheel-spinner" /><div>
      <ToolPageShell>
        <WheelSpinner />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
