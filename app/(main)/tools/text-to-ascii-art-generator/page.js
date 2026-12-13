import { withToolMetadata } from "@/lib/toolMetadata";
import TextToASCIIArtGenerator from "@/app/(main)/tools-compo/tools/TextToASCIIArtGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/text-to-ascii-art-generator");

export default function TextToASCIIArtGeneratorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/text-to-ascii-art-generator"> <ToolStructuredData toolPath="/tools/text-to-ascii-art-generator" /><><TextToASCIIArtGenerator /></></ToolRouteExperienceServer></>;
}
