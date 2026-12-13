import { withToolMetadata } from "@/lib/toolMetadata";
import LandUnitConverter from "@/app/(main)/tools-compo/tools/geo-physics/LandUnitConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

const url = "https://toolstrek.vercel.app/tools/land-unit-converter";
const description = "Convert land area between bigha, katha, decimal, acre, hectare, square feet, marla, kanal, guntha, and metric units. Choose or customize regional definitions and see a live parcel illustration.";

export const metadata = withToolMetadata("/tools/land-unit-converter");

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Land Unit Converter - ToolsTrek", url, description, applicationCategory: "UtilitiesApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><ToolRouteExperienceServer toolPath="/tools/land-unit-converter"> <ToolStructuredData toolPath="/tools/land-unit-converter" /><><LandUnitConverter /></></ToolRouteExperienceServer></>;
}
