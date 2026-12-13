import { withToolMetadata } from "@/lib/toolMetadata";
import MiniGames from "@/app/(main)/tools-compo/tools/MiniGames";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/tic-tac-toe");

export default function TicTacToePage() {
  return <><ToolRouteExperienceServer toolPath="/tools/tic-tac-toe"> <ToolStructuredData toolPath="/tools/tic-tac-toe" /><MiniGames gameId="tic-tac-toe" /></ToolRouteExperienceServer></>;
}
