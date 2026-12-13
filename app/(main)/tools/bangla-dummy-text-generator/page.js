import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/bangla-dummy-text-generator");

export default function BanglaDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/bangla-dummy-text-generator"> <ToolStructuredData toolPath="/tools/bangla-dummy-text-generator" /><DummyTextGenerator languageId="bangla" /></ToolRouteExperienceServer></>;
}
