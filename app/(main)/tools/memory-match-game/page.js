import { withToolMetadata } from "@/lib/toolMetadata";
import MiniGames from "@/app/(main)/tools-compo/tools/MiniGames";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/memory-match-game");

export default function MemoryMatchGamePage() {
  return <><ToolRouteExperienceServer toolPath="/tools/memory-match-game"> <ToolStructuredData toolPath="/tools/memory-match-game" /><MiniGames gameId="memory-match" /></ToolRouteExperienceServer></>;
}
