import { withToolMetadata } from "@/lib/toolMetadata";
import EmojiRemoverExtractor from "@/app/(main)/tools-compo/tools/EmojiRemoverExtractor";

const CANONICAL = "https://toolstrek.vercel.app/tools/emoji-remover-extractor";

export const metadata = withToolMetadata("/tools/emoji-remover-extractor", {
  alternates: { canonical: CANONICAL },
  title: "Emoji Remover & Extractor — Unicode-Aware Emoji Tool | ToolsTrek",
  description:
    "Remove emoji from text, extract unique emoji, or replace each glyph with a custom tag. Correctly handles ZWJ family emoji, flags, keycaps, and skin tones. Free, private, and client-side.",
  keywords: [
    "emoji remover",
    "remove emoji from text",
    "emoji extractor",
    "extract emoji from text",
    "emoji replacement tool",
    "emoji stripper",
    "remove emojis online",
    "unicode emoji grapheme",
    "extract unique emoji",
    "emoji counter",
    "remove emoji from string",
    "emoji text cleaner",
  ],
  openGraph: {
    title: "Emoji Remover & Extractor — Unicode-Aware Emoji Tool | ToolsTrek",
    description:
      "Strip, extract, count, or replace emoji in text. Unicode grapheme handling keeps family sequences, regional flags, and skin-tone emoji together.",
    url: CANONICAL,
    siteName: "ToolsTrek",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Emoji Remover & Extractor | ToolsTrek",
    description:
      "Remove, extract, or replace emoji with Unicode-aware handling for ZWJ sequences, flags, and skin tones. Runs in your browser.",
  },
});

export default function EmojiRemoverExtractorPage() {
  return <EmojiRemoverExtractor />;
}
