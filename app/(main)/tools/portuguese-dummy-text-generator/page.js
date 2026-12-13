import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/portuguese-dummy-text-generator");

export default function PortugueseDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/portuguese-dummy-text-generator"> <ToolStructuredData toolPath="/tools/portuguese-dummy-text-generator" /><DummyTextGenerator languageId="portuguese" /></ToolRouteExperienceServer></>;
}
