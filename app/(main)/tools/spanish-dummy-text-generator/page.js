import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/spanish-dummy-text-generator");

export default function SpanishDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/spanish-dummy-text-generator"> <ToolStructuredData toolPath="/tools/spanish-dummy-text-generator" /><DummyTextGenerator languageId="spanish" /></ToolRouteExperienceServer></>;
}
