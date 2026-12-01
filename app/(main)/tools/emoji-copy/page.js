import { withToolMetadata } from "@/lib/toolMetadata";
import EmojiCopy from "@/app/(main)/tools-compo/tools/EmojiCopy";

const CANONICAL = "https://toolstrek.vercel.app/tools/emoji-copy";
const description = "Copy emoji from a searchable 3,521-entry Unicode catalog. Browse popular emoji, flags, people, food, symbols, and more; set a skin tone, save favorites, and build a sequence. Works offline in your browser.";

export const metadata = withToolMetadata("/tools/emoji-copy", {
  alternates: { canonical: CANONICAL },
  title: "Emoji Copy — Search and Copy the Full Emoji Catalog | ToolsTrek",
  description,
  keywords: ["emoji copy", "emoji picker", "copy emoji", "emoji catalog", "emoji keyboard online", "emoji search", "emoji symbols", "emoji flags", "emoji with skin tone", "favorite emoji", "emoji clipboard"],
  openGraph: { title: "Emoji Copy — Search and Copy Emoji | ToolsTrek", description, url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Emoji Copy | ToolsTrek", description },
});

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Emoji Copy",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  description,
  url: CANONICAL,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export default function EmojiCopyPage() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} /><EmojiCopy /></>;
}
