import { withToolMetadata } from "@/lib/toolMetadata";
import MiniGames from "@/app/(main)/tools-compo/tools/MiniGames";

const CANONICAL = "https://toolstrek.vercel.app/tools/tic-tac-toe";
export const metadata = withToolMetadata("/tools/tic-tac-toe", {
  alternates: { canonical: CANONICAL },
  title: "Tic Tac Toe Online — Play vs Computer or a Friend | ToolsTrek",
  description: "Play Tic Tac Toe online against a computer with easy, tactical, or unbeatable difficulty, or challenge a friend locally. Track wins, draws, and undo moves.",
  keywords: ["tic tac toe", "tic tac toe online", "play noughts and crosses", "tic tac toe computer", "two player tic tac toe"],
  openGraph: { title: "Tic Tac Toe Online | ToolsTrek", description: "Play local two-player Tic Tac Toe or challenge the computer.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Tic Tac Toe | ToolsTrek", description: "Play Tic Tac Toe against a friend or an adjustable computer opponent." },
});

export default function TicTacToePage() {
  return <MiniGames gameId="tic-tac-toe" />;
}
