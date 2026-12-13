import { withToolMetadata } from "@/lib/toolMetadata";
import DisposableEmailDetector from "@/app/(main)/tools-compo/tools/DisposableEmailDetector";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/disposable-email-detector");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/disposable-email-detector"> <ToolStructuredData toolPath="/tools/disposable-email-detector" /><div>
      {/* Structured data for SEO */}
      <DisposableEmailDetector />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
