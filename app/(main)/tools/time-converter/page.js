import { withToolMetadata } from "@/lib/toolMetadata";
import TimeConverter from "@/app/(main)/tools-compo/TimeConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/time-converter");

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Time Converter - Toolstrek",
    url: "https://toolstrek.vercel.app/tools/time-converter",
    description:
      "Free online time converter. Instantly convert between nanoseconds, milliseconds, seconds, minutes, hours, days, weeks, months, and years.",
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <><ToolRouteExperienceServer toolPath="/tools/time-converter"> <ToolStructuredData toolPath="/tools/time-converter" /><>
      <TimeConverter />
    </></ToolRouteExperienceServer></>
  );
}
