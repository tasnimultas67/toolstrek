import { withToolMetadata } from "@/lib/toolMetadata";
import DogCatAgeCalculator from "@/app/(main)/tools-compo/tools/dog-cat-age-calculator/DogCatAgeCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/dog-cat-age-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/dog-cat-age-calculator"> <ToolStructuredData toolPath="/tools/dog-cat-age-calculator" /><div>
      {/* Structured data for the tool */}
      {/* FAQ structured data — mirrors the on-page accordion */}
      <DogCatAgeCalculator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
