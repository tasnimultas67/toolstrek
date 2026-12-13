import { withToolMetadata } from "@/lib/toolMetadata";
import CssFlexboxGenerator from "@/app/(main)/tools-compo/tools/CssFlexboxGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/css-flexbox-generator");

export default function CssFlexboxGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/css-flexbox-generator"> <ToolStructuredData toolPath="/tools/css-flexbox-generator" /><CssFlexboxGenerator /></ToolRouteExperienceServer></>;
}
