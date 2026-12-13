import { withToolMetadata } from "@/lib/toolMetadata";
import SSLChecker from "@/app/(main)/tools-compo/tools/SSLChecker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/ssl-checker");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/ssl-checker"> <ToolStructuredData toolPath="/tools/ssl-checker" /><div>
      {/* Structured data for SEO */}
      <SSLChecker />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
