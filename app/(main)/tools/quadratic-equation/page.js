import { withToolMetadata } from "@/lib/toolMetadata";
import QuadraticEquation from "@/app/(main)/tools-compo/tools/quadratic-equation/QuadraticEquation";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/quadratic-equation");

export default function QuadraticEquationPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/quadratic-equation"> <ToolStructuredData toolPath="/tools/quadratic-equation" /><>
      <QuadraticEquation />
    </></ToolRouteExperienceServer></>
  );
}
