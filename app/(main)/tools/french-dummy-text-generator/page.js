import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/french-dummy-text-generator");

export default function FrenchDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/french-dummy-text-generator"> <ToolStructuredData toolPath="/tools/french-dummy-text-generator" /><DummyTextGenerator languageId="french" /></ToolRouteExperienceServer></>;
}
