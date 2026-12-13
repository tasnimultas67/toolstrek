import { withToolMetadata } from "@/lib/toolMetadata";
import GradientGenerator from "@/app/(main)/tools-compo/tools/GradientGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/gradient-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/gradient-generator"> <ToolStructuredData toolPath="/tools/gradient-generator" /><div>
      {/* Structured data for SEO */}
      <GradientGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
