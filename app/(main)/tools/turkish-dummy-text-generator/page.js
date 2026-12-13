import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/turkish-dummy-text-generator");

export default function TurkishDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/turkish-dummy-text-generator"> <ToolStructuredData toolPath="/tools/turkish-dummy-text-generator" /><DummyTextGenerator languageId="turkish" /></ToolRouteExperienceServer></>;
}
