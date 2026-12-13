import { withToolMetadata } from "@/lib/toolMetadata";
import OnlineNotepad from "@/app/(main)/tools-compo/tools/OnlineNotepad";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/online-notepad");

export default function OnlineNotepadPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/online-notepad"> <ToolStructuredData toolPath="/tools/online-notepad" /><div>
      <OnlineNotepad />
    </div></ToolRouteExperienceServer></>
  );
}
