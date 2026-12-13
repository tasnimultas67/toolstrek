import { withToolMetadata } from "@/lib/toolMetadata";
import CookingConverter from "@/app/(main)/tools-compo/tools/CookingConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/cooking-converter");

export default function CookingConverterPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/cooking-converter"> <ToolStructuredData toolPath="/tools/cooking-converter" /><CookingConverter /></ToolRouteExperienceServer></>;
}
