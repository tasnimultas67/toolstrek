import { withToolMetadata } from "@/lib/toolMetadata";
import FunnelChartGenerator from "@/app/(main)/tools-compo/tools/funnel-chart-generator/FunnelChartGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/funnel-chart-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/funnel-chart-generator"> <ToolStructuredData toolPath="/tools/funnel-chart-generator" /><div>
      {/* Structured data for SEO */}
      {/* FAQ structured data */}
      <FunnelChartGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
