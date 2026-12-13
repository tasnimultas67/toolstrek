import { withToolMetadata } from "@/lib/toolMetadata";
import GeodeticDistanceCalculator from "@/app/(main)/tools-compo/tools/geo-physics/GeodeticDistanceCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

const url = "https://toolstrek.vercel.app/tools/geodetic-distance-calculator";
const description = "Calculate the shortest distance and bearings between two coordinates on WGS 84, GRS 80, Clarke 1866, or a custom ellipsoid. Includes a spherical fallback for near-antipodal routes.";

export const metadata = withToolMetadata("/tools/geodetic-distance-calculator");

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Geodetic Distance Calculator - ToolsTrek", url, description, applicationCategory: "UtilitiesApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><ToolRouteExperienceServer toolPath="/tools/geodetic-distance-calculator"> <ToolStructuredData toolPath="/tools/geodetic-distance-calculator" /><><GeodeticDistanceCalculator /></></ToolRouteExperienceServer></>;
}
