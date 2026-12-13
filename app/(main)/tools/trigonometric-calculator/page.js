import { withToolMetadata } from "@/lib/toolMetadata";
import TrigonometricCalculator from "@/app/(main)/tools-compo/tools/trigonometric-calculator/TrigonometricCalculator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/trigonometric-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/trigonometric-calculator"> <ToolStructuredData toolPath="/tools/trigonometric-calculator" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <TrigonometricCalculator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
