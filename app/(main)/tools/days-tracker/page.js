import { withToolMetadata } from "@/lib/toolMetadata";
import DaysTracker from "../../tools-compo/DaysTracker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/days-tracker");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/days-tracker"> <ToolStructuredData toolPath="/tools/days-tracker" /><div>
      <DaysTracker></DaysTracker>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
