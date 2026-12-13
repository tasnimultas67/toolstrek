import { withToolMetadata } from "@/lib/toolMetadata";
import AgeOnOtherPlanets from "@/app/(main)/tools-compo/tools/age-on-other-planets/AgeOnOtherPlanets";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/age-on-other-planets");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/age-on-other-planets"> <ToolStructuredData toolPath="/tools/age-on-other-planets" /><div>
      {/* Structured data for the tool */}
      {/* FAQ structured data — mirrors the on-page accordion */}
      <AgeOnOtherPlanets />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
