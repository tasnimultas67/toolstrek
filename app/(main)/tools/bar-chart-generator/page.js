import { withToolMetadata } from "@/lib/toolMetadata";
import BarChartGenerator from "@/app/(main)/tools-compo/tools/bar-chart-generator/BarChartGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/bar-chart-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/bar-chart-generator"> <ToolStructuredData toolPath="/tools/bar-chart-generator" /><div>
      {/* Structured data for SEO */}
      {/* FAQ structured data */}
      <BarChartGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
