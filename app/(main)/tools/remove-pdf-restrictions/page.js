import { withToolMetadata } from "@/lib/toolMetadata";
import PDFUnlocker from "@/app/(main)/tools-compo/tools/PDFUnlocker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

const url = "https://toolstrek.vercel.app/tools/remove-pdf-restrictions";
const description = "Audit and remove printing, copying, and editing restrictions from PDFs you are authorized to modify. The lossless qpdf engine runs in your browser and verifies the exported file.";

export const metadata = withToolMetadata("/tools/remove-pdf-restrictions");

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Remove PDF Restrictions - ToolsTrek", url, description, applicationCategory: "UtilitiesApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><ToolRouteExperienceServer toolPath="/tools/remove-pdf-restrictions"> <ToolStructuredData toolPath="/tools/remove-pdf-restrictions" /><><PDFUnlocker mode="restrictions" /></></ToolRouteExperienceServer></>;
}
