import { withToolMetadata } from "@/lib/toolMetadata";
import MiniGames from "@/app/(main)/tools-compo/tools/MiniGames";

const CANONICAL = "https://toolstrek.vercel.app/tools/memory-match-game";
export const metadata = withToolMetadata("/tools/memory-match-game", {
  alternates: { canonical: CANONICAL },
  title: "Memory Match Game — Find the Matching Pairs | ToolsTrek",
  description: "Play a responsive memory card game with adjustable pair counts, animal, food, and symbol themes, move tracking, and a timer.",
  keywords: ["memory match game", "memory card game online", "matching pairs game", "brain memory game", "flip card matching game"],
  openGraph: { title: "Memory Match Game | ToolsTrek", description: "Find matching card pairs and track your moves and time.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Memory Match Game | ToolsTrek", description: "Play a customizable card matching game." },
});

export default function MemoryMatchGamePage() {
  return <MiniGames gameId="memory-match" />;
}
