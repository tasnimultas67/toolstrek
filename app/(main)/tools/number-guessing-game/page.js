import { withToolMetadata } from "@/lib/toolMetadata";
import MiniGames from "@/app/(main)/tools-compo/tools/MiniGames";

const CANONICAL = "https://toolstrek.vercel.app/tools/number-guessing-game";
export const metadata = withToolMetadata("/tools/number-guessing-game", {
  alternates: { canonical: CANONICAL },
  title: "Number Guessing Game — Custom Ranges & Hints | ToolsTrek",
  description: "Play a number guessing game with custom ranges, adjustable attempts, higher/lower clues, warmer/colder hints, streaks, and guess history.",
  keywords: ["number guessing game", "guess the number", "number game online", "higher lower guessing game", "number guessing challenge"],
  openGraph: { title: "Number Guessing Game | ToolsTrek", description: "Choose a range and use clues to find the secret number.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Number Guessing Game | ToolsTrek", description: "A customizable number guessing mini game." },
});

export default function NumberGuessingGamePage() {
  return <MiniGames gameId="number-guessing" />;
}
