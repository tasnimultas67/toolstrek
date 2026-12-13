import { withToolMetadata } from "@/lib/toolMetadata";
import CalorieCalculator from "@/app/(main)/tools-compo/tools/CalorieCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/calorie-calculator");

export default function CalorieCalculatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/calorie-calculator"> <ToolStructuredData toolPath="/tools/calorie-calculator" /><CalorieCalculator /></ToolRouteExperienceServer></>;
}
