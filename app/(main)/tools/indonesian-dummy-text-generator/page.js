import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/indonesian-dummy-text-generator");

export default function IndonesianDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/indonesian-dummy-text-generator"> <ToolStructuredData toolPath="/tools/indonesian-dummy-text-generator" /><DummyTextGenerator languageId="indonesian" /></ToolRouteExperienceServer></>;
}
