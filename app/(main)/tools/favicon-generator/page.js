import { withToolMetadata } from "@/lib/toolMetadata";
import FaviconGenerator from "@/app/(main)/tools-compo/tools/FaviconGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/favicon-generator");

export default function FaviconGeneratorPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/favicon-generator"> <ToolStructuredData toolPath="/tools/favicon-generator" /><div>
      <FaviconGenerator />
    </div></ToolRouteExperienceServer></>
  );
}
