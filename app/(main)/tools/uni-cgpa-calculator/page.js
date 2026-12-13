import { withToolMetadata } from "@/lib/toolMetadata";
import UniCGPACalculator from "@/app/(main)/tools-compo/tools/UniCGPACalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/uni-cgpa-calculator");

export default function Page() {
  return <><ToolRouteExperienceServer toolPath="/tools/uni-cgpa-calculator"> <ToolStructuredData toolPath="/tools/uni-cgpa-calculator" /><UniCGPACalculator /></ToolRouteExperienceServer></>;
}
