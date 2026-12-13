import { withToolMetadata } from "@/lib/toolMetadata";
import HeicConverter from "@/app/(main)/tools-compo/tools/HeicConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/heic-converter");

export default function HeicConverterPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/heic-converter"> <ToolStructuredData toolPath="/tools/heic-converter" /><HeicConverter /></ToolRouteExperienceServer></>;
}
