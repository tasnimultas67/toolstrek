import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/arabic-dummy-text-generator");

export default function ArabicDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/arabic-dummy-text-generator"> <ToolStructuredData toolPath="/tools/arabic-dummy-text-generator" /><DummyTextGenerator languageId="arabic" /></ToolRouteExperienceServer></>;
}
