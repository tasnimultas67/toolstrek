import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/russian-dummy-text-generator");

export default function RussianDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/russian-dummy-text-generator"> <ToolStructuredData toolPath="/tools/russian-dummy-text-generator" /><DummyTextGenerator languageId="russian" /></ToolRouteExperienceServer></>;
}
