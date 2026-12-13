import { withToolMetadata } from "@/lib/toolMetadata";
import EmojiRemoverExtractor from "@/app/(main)/tools-compo/tools/EmojiRemoverExtractor";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/emoji-remover-extractor");

export default function EmojiRemoverExtractorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/emoji-remover-extractor"> <ToolStructuredData toolPath="/tools/emoji-remover-extractor" /><EmojiRemoverExtractor /></ToolRouteExperienceServer></>;
}
