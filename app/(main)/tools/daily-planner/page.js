import { withToolMetadata } from "@/lib/toolMetadata";
import DailyPlanner from "@/app/(main)/tools-compo/tools/DailyPlanner";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/daily-planner");

export default function DailyPlannerPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/daily-planner"> <ToolStructuredData toolPath="/tools/daily-planner" /><div>
      <DailyPlanner />
    </div></ToolRouteExperienceServer></>
  );
}
