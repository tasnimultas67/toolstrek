import { withToolMetadata } from "@/lib/toolMetadata";
import ClassScheduleMaker from "@/app/(main)/tools-compo/tools/ClassScheduleMaker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/class-schedule-maker");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/class-schedule-maker"> <ToolStructuredData toolPath="/tools/class-schedule-maker" /><ClassScheduleMaker /></ToolRouteExperienceServer></>;
};

export default page;
