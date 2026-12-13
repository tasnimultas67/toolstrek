import { withToolMetadata } from "@/lib/toolMetadata";
import WebTechDetector from "@/app/(main)/tools-compo/tools/WebTechDetector";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/website-tech-detector");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/website-tech-detector"> <ToolStructuredData toolPath="/tools/website-tech-detector" /><div>
      {/* Structured data for SEO */}
      <WebTechDetector />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
