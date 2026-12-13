import { withToolMetadata } from "@/lib/toolMetadata";
import RemovePDFAnnotations from "@/app/(main)/tools-compo/tools/RemovePDFAnnotations";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

const url = "https://toolstrek.vercel.app/tools/remove-pdf-annotations";
const description = "Remove comments, highlights, drawings, stamps, or links from PDF pages. Select annotation types and page ranges, preserve form fields, verify the output, and download locally.";

export const metadata = withToolMetadata("/tools/remove-pdf-annotations");

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Remove PDF Annotations - ToolsTrek", url, description, applicationCategory: "UtilitiesApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><ToolRouteExperienceServer toolPath="/tools/remove-pdf-annotations"> <ToolStructuredData toolPath="/tools/remove-pdf-annotations" /><><RemovePDFAnnotations /></></ToolRouteExperienceServer></>;
}
