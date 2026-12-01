import { withToolMetadata } from "@/lib/toolMetadata";
import LandUnitConverter from "@/app/(main)/tools-compo/tools/geo-physics/LandUnitConverter";

const url = "https://toolstrek.vercel.app/tools/land-unit-converter";
const description = "Convert land area between bigha, katha, decimal, acre, hectare, square feet, marla, kanal, guntha, and metric units. Choose or customize regional definitions and see a live parcel illustration.";

export const metadata = withToolMetadata("/tools/land-unit-converter", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/land-unit-converter" },
  title: "Land Unit Converter | ToolsTrek",
  description,
  keywords: ["land unit converter", "bigha to square feet", "katha converter", "acre converter", "marla kanal converter", "land area calculator", "regional land measure"],
  openGraph: { title: "Land Unit Converter | ToolsTrek", description, url, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Land Unit Converter | ToolsTrek", description },
});

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Land Unit Converter - ToolsTrek", url, description, applicationCategory: "UtilitiesApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><LandUnitConverter /></>;
}
