import { withToolMetadata } from "@/lib/toolMetadata";
import BabyGrowthFeedingCalculator from "@/app/(main)/tools-compo/tools/baby-growth-feeding-calculator/BabyGrowthFeedingCalculator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/baby-growth-feeding-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/baby-growth-feeding-calculator"> <ToolStructuredData toolPath="/tools/baby-growth-feeding-calculator" /><div>
      <ToolPageShell>
        <BabyGrowthFeedingCalculator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
