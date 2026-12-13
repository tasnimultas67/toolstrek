import { withToolMetadata } from "@/lib/toolMetadata";
import ProjectileMotionCalculator from "@/app/(main)/tools-compo/tools/geo-physics/ProjectileMotionCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

const url = "https://toolstrek.vercel.app/tools/projectile-motion-calculator";
const description = "Calculate and plot projectile range, peak height, and flight time from launch speed, angle, start height, and gravity. Add adjustable quadratic drag, object properties, and wind.";

export const metadata = withToolMetadata("/tools/projectile-motion-calculator");

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Projectile Motion Calculator - ToolsTrek", url, description, applicationCategory: "EducationalApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><ToolRouteExperienceServer toolPath="/tools/projectile-motion-calculator"> <ToolStructuredData toolPath="/tools/projectile-motion-calculator" /><><ProjectileMotionCalculator /></></ToolRouteExperienceServer></>;
}
