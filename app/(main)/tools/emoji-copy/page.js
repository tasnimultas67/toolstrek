import { withToolMetadata } from "@/lib/toolMetadata";
import EmojiCopy from "@/app/(main)/tools-compo/tools/EmojiCopy";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/emoji-copy");

export default function EmojiCopyPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/emoji-copy"> <ToolStructuredData toolPath="/tools/emoji-copy" /><><EmojiCopy /></></ToolRouteExperienceServer></>;
}
