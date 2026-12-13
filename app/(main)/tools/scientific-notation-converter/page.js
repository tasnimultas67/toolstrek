import { withToolMetadata } from "@/lib/toolMetadata";
import ScientificNotationConverter from "@/app/(main)/tools-compo/tools/scientific-notation-converter/ScientificNotationConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/scientific-notation-converter");

export default function ScientificNotationConverterPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/scientific-notation-converter"> <ToolStructuredData toolPath="/tools/scientific-notation-converter" /><ScientificNotationConverter /></ToolRouteExperienceServer></>;
}
