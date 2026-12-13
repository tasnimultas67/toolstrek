import { withToolMetadata } from "@/lib/toolMetadata";
import RadarChartGenerator from "@/app/(main)/tools-compo/tools/radar-chart-generator/RadarChartGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/radar-chart-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/radar-chart-generator"> <ToolStructuredData toolPath="/tools/radar-chart-generator" /><div>
      {/* Structured data for SEO */}
      {/* FAQ structured data */}
      <RadarChartGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
