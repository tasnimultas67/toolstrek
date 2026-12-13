import { withToolMetadata } from "@/lib/toolMetadata";
import IsItDown from "@/app/(main)/tools-compo/tools/is-it-down/IsItDown";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/is-it-down");

export default function IsItDownPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/is-it-down"> <ToolStructuredData toolPath="/tools/is-it-down" /><>
      <IsItDown />
    </></ToolRouteExperienceServer></>
  );
}
