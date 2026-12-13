import { withToolMetadata } from "@/lib/toolMetadata";
import FreelanceRateCalculator from "@/app/(main)/tools-compo/tools/freelance-rate-calculator/FreelanceRateCalculator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/freelance-rate-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/freelance-rate-calculator"> <ToolStructuredData toolPath="/tools/freelance-rate-calculator" /><div>
      <ToolPageShell>
        <FreelanceRateCalculator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
