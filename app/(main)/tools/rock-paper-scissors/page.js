import { withToolMetadata } from "@/lib/toolMetadata";
import MiniGames from "@/app/(main)/tools-compo/tools/MiniGames";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/rock-paper-scissors");

export default function RockPaperScissorsPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/rock-paper-scissors"> <ToolStructuredData toolPath="/tools/rock-paper-scissors" /><MiniGames gameId="rock-paper-scissors" /></ToolRouteExperienceServer></>;
}
