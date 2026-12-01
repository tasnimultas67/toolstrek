import { withToolMetadata } from "@/lib/toolMetadata";
import MiniGames from "@/app/(main)/tools-compo/tools/MiniGames";

const CANONICAL = "https://toolstrek.vercel.app/tools/rock-paper-scissors";
export const metadata = withToolMetadata("/tools/rock-paper-scissors", {
  alternates: { canonical: CANONICAL },
  title: "Rock Paper Scissors Online — Classic & Lizard Spock | ToolsTrek",
  description: "Play Rock Paper Scissors online with classic or Lizard–Spock rules, configurable best-of matches, a running score, and recent-round history.",
  keywords: ["rock paper scissors", "rock paper scissors online", "lizard spock game", "play rock paper scissors", "best of rock paper scissors"],
  openGraph: { title: "Rock Paper Scissors Online | ToolsTrek", description: "Play classic or extended Rock Paper Scissors matches.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Rock Paper Scissors | ToolsTrek", description: "Play a best-of match with classic or extended rules." },
});

export default function RockPaperScissorsPage() {
  return <MiniGames gameId="rock-paper-scissors" />;
}
