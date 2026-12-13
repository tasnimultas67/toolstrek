import { withToolMetadata } from "@/lib/toolMetadata";
import CGPACalculator from "@/app/(main)/tools-compo/tools/CGPACalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/cgpa-calculator");

export default function Page() {
  return <><ToolRouteExperienceServer toolPath="/tools/cgpa-calculator"> <ToolStructuredData toolPath="/tools/cgpa-calculator" /><CGPACalculator /></ToolRouteExperienceServer></>;
}
