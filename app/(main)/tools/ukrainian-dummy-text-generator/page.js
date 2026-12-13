import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/ukrainian-dummy-text-generator");

export default function UkrainianDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/ukrainian-dummy-text-generator"> <ToolStructuredData toolPath="/tools/ukrainian-dummy-text-generator" /><DummyTextGenerator languageId="ukrainian" /></ToolRouteExperienceServer></>;
}
