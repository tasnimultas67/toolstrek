import { withToolMetadata } from "@/lib/toolMetadata";
import SignPDF from "@/app/(main)/tools-compo/tools/SignPDF";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

const url = "https://toolstrek.vercel.app/tools/sign-pdf";
const description = "Add a visible electronic signature to a PDF. Draw it, type a script-style name, or upload an image, position it on a page, and export locally in your browser.";

export const metadata = withToolMetadata("/tools/sign-pdf");

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Sign PDF - ToolsTrek", url, description, applicationCategory: "UtilitiesApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><ToolRouteExperienceServer toolPath="/tools/sign-pdf"> <ToolStructuredData toolPath="/tools/sign-pdf" /><><SignPDF /></></ToolRouteExperienceServer></>;
}
