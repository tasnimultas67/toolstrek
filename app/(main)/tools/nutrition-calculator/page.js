import { withToolMetadata } from "@/lib/toolMetadata";
import NutritionCalculator from "@/app/(main)/tools-compo/tools/NutritionCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/nutrition-calculator");

export default function NutritionCalculatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/nutrition-calculator"> <ToolStructuredData toolPath="/tools/nutrition-calculator" /><NutritionCalculator /></ToolRouteExperienceServer></>;
}
