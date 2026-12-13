import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/persian-dummy-text-generator");

export default function PersianDummyTextGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/persian-dummy-text-generator"> <ToolStructuredData toolPath="/tools/persian-dummy-text-generator" /><DummyTextGenerator languageId="persian" /></ToolRouteExperienceServer></>;
}
