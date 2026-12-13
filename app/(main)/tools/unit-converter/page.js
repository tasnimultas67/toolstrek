import { withToolMetadata } from "@/lib/toolMetadata";
import UnitConverter from "@/app/(main)/tools-compo/UnitConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/unit-converter");

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Unit Converter - Toolstrek",
    "url": "https://toolstrek.vercel.app/tools/unit-converter",
    "description": "Free online unit converter. Convert length, weight, temperature, area, volume, speed, time and data storage units instantly.",
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "browserRequirements": "Requires JavaScript. Requires HTML5.",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  return (
    <><ToolRouteExperienceServer toolPath="/tools/unit-converter"> <ToolStructuredData toolPath="/tools/unit-converter" /><>
      <UnitConverter />
    </></ToolRouteExperienceServer></>
  );
}
