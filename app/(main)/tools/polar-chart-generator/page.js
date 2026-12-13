import { withToolMetadata } from "@/lib/toolMetadata";
import PolarChartGenerator from "@/app/(main)/tools-compo/tools/polar-chart-generator/PolarChartGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/polar-chart-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/polar-chart-generator"> <ToolStructuredData toolPath="/tools/polar-chart-generator" /><div>
      {/* Structured data for SEO */}
      {/* FAQ structured data */}
      <PolarChartGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
