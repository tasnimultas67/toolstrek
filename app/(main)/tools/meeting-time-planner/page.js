import { withToolMetadata } from "@/lib/toolMetadata";
import MeetingTimePlanner from "@/app/(main)/tools-compo/tools/meeting-time-planner/MeetingTimePlanner";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/meeting-time-planner");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/meeting-time-planner"> <ToolStructuredData toolPath="/tools/meeting-time-planner" /><div>
      <MeetingTimePlanner />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
