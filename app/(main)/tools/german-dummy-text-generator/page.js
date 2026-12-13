import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/german-dummy-text-generator");

export default function GermanDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/german-dummy-text-generator"> <ToolStructuredData toolPath="/tools/german-dummy-text-generator" /><DummyTextGenerator languageId="german" /></ToolRouteExperienceServer></>;
}
