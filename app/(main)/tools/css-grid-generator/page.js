import { withToolMetadata } from "@/lib/toolMetadata";
import CssGridGenerator from "@/app/(main)/tools-compo/tools/CssGridGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/css-grid-generator");

export default function CssGridGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/css-grid-generator"> <ToolStructuredData toolPath="/tools/css-grid-generator" /><CssGridGenerator /></ToolRouteExperienceServer></>;
}
