import { withToolMetadata } from "@/lib/toolMetadata";
import PieChartGenerator from "@/app/(main)/tools-compo/tools/pie-chart-generator/PieChartGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/pie-chart-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/pie-chart-generator"> <ToolStructuredData toolPath="/tools/pie-chart-generator" /><div>
      {/* Structured data for SEO */}
      {/* FAQ structured data */}
      <PieChartGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
