import { withToolMetadata } from "@/lib/toolMetadata";
import FractionCalculator from "@/app/(main)/tools-compo/tools/fraction-calculator/FractionCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/fraction-calculator");

export default function FractionCalculatorPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/fraction-calculator"> <ToolStructuredData toolPath="/tools/fraction-calculator" /><>
      <FractionCalculator />
    </></ToolRouteExperienceServer></>
  );
}
