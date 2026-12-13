import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/nepali-dummy-text-generator");

export default function NepaliDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/nepali-dummy-text-generator"> <ToolStructuredData toolPath="/tools/nepali-dummy-text-generator" /><DummyTextGenerator languageId="nepali" /></ToolRouteExperienceServer></>;
}
