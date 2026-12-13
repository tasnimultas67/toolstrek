import { withToolMetadata } from "@/lib/toolMetadata";
import MiniGames from "@/app/(main)/tools-compo/tools/MiniGames";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/number-guessing-game");

export default function NumberGuessingGamePage() {
  return <><ToolRouteExperienceServer toolPath="/tools/number-guessing-game"> <ToolStructuredData toolPath="/tools/number-guessing-game" /><MiniGames gameId="number-guessing" /></ToolRouteExperienceServer></>;
}
