import { withToolMetadata } from "@/lib/toolMetadata";
import TextToASCIIArtGenerator from "@/app/(main)/tools-compo/tools/TextToASCIIArtGenerator";

const CANONICAL = "https://toolstrek.vercel.app/tools/text-to-ascii-art-generator";
const description = "Create copy-ready ASCII text art with five bundled styles: Standard, Block, Banner, Slant, and Mini. Customize characters, spacing, wrapping, and alignment. Runs locally in your browser.";

export const metadata = withToolMetadata("/tools/text-to-ascii-art-generator", {
  alternates: { canonical: CANONICAL },
  title: "Text to ASCII Art Generator — Five Copy-Ready Fonts | ToolsTrek",
  description,
  keywords: ["text to ascii art", "ascii text generator", "figlet text generator", "ascii banner maker", "text art generator", "standard ascii font", "block letters text", "slant ascii text", "mini ascii font", "copy ascii art", "online text art"],
  openGraph: { title: "Text to ASCII Art Generator | ToolsTrek", description, url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Text to ASCII Art Generator | ToolsTrek", description },
});

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Text to ASCII Art Generator",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  description,
  url: CANONICAL,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export default function TextToASCIIArtGeneratorPage() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} /><TextToASCIIArtGenerator /></>;
}
