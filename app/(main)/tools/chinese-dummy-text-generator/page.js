import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/chinese-dummy-text-generator");

export default function ChineseDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/chinese-dummy-text-generator"> <ToolStructuredData toolPath="/tools/chinese-dummy-text-generator" /><DummyTextGenerator languageId="chinese" /></ToolRouteExperienceServer></>;
}
