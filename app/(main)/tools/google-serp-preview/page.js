import { withToolMetadata } from "@/lib/toolMetadata";
import GoogleSerpPreview from "@/app/(main)/tools-compo/tools/GoogleSerpPreview";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/google-serp-preview");

export default function GoogleSerpPreviewPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/google-serp-preview"> <ToolStructuredData toolPath="/tools/google-serp-preview" /><GoogleSerpPreview /></ToolRouteExperienceServer></>;
}
