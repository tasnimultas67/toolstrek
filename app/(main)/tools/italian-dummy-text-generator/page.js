import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/italian-dummy-text-generator");

export default function ItalianDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/italian-dummy-text-generator"> <ToolStructuredData toolPath="/tools/italian-dummy-text-generator" /><DummyTextGenerator languageId="italian" /></ToolRouteExperienceServer></>;
}
