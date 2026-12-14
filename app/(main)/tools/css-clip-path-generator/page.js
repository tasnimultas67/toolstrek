import { withToolMetadata } from "@/lib/toolMetadata";
import CssClipPathGenerator from "@/app/(main)/tools-compo/tools/CssClipPathGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/css-clip-path-generator");

export default function CssClipPathGeneratorPage() {
  return (
    <ToolRouteExperienceServer toolPath="/tools/css-clip-path-generator">
      <ToolStructuredData toolPath="/tools/css-clip-path-generator" />
      <CssClipPathGenerator />
    </ToolRouteExperienceServer>
  );
}
