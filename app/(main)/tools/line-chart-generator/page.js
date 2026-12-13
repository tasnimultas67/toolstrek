import { withToolMetadata } from "@/lib/toolMetadata";
import LineChartGenerator from "@/app/(main)/tools-compo/tools/line-chart-generator/LineChartGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/line-chart-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/line-chart-generator"> <ToolStructuredData toolPath="/tools/line-chart-generator" /><div>
      {/* Structured data for SEO */}
      {/* FAQ structured data */}
      <LineChartGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
