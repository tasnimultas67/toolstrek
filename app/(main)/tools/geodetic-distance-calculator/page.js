import { withToolMetadata } from "@/lib/toolMetadata";
import GeodeticDistanceCalculator from "@/app/(main)/tools-compo/tools/geo-physics/GeodeticDistanceCalculator";

const url = "https://toolstrek.vercel.app/tools/geodetic-distance-calculator";
const description = "Calculate the shortest distance and bearings between two coordinates on WGS 84, GRS 80, Clarke 1866, or a custom ellipsoid. Includes a spherical fallback for near-antipodal routes.";

export const metadata = withToolMetadata("/tools/geodetic-distance-calculator", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/geodetic-distance-calculator" },
  title: "Geodetic Distance Calculator | ToolsTrek",
  description,
  keywords: ["geodetic distance calculator", "ellipsoid distance", "vincenty calculator", "coordinate distance", "GPS distance and bearing"],
  openGraph: { title: "Geodetic Distance Calculator | ToolsTrek", description, url, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Geodetic Distance Calculator | ToolsTrek", description },
});

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Geodetic Distance Calculator - ToolsTrek", url, description, applicationCategory: "UtilitiesApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><GeodeticDistanceCalculator /></>;
}
