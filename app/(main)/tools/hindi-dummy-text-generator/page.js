import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/hindi-dummy-text-generator");

export default function HindiDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/hindi-dummy-text-generator"> <ToolStructuredData toolPath="/tools/hindi-dummy-text-generator" /><DummyTextGenerator languageId="hindi" /></ToolRouteExperienceServer></>;
}
