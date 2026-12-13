import { withToolMetadata } from "@/lib/toolMetadata";
import PregnancyDueDateCalculator from "@/app/(main)/tools-compo/tools/pregnancy-due-date-calculator/PregnancyDueDateCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/pregnancy-due-date-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/pregnancy-due-date-calculator"> <ToolStructuredData toolPath="/tools/pregnancy-due-date-calculator" /><div>
      <PregnancyDueDateCalculator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
