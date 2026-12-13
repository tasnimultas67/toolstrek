import { withToolMetadata } from "@/lib/toolMetadata";
import MarkdownToPDF from "@/app/(main)/tools-compo/tools/MarkdownToPDF";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

const url = "https://toolstrek.vercel.app/tools/markdown-to-pdf";
const description = "Convert Markdown files into paginated PDFs with GitHub Flavored Markdown, syntax-highlighted code, tables, task lists, custom page layouts, typography, and local browser rendering.";

export const metadata = withToolMetadata("/tools/markdown-to-pdf");

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Markdown to PDF - ToolsTrek", url, description, applicationCategory: "DeveloperApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><ToolRouteExperienceServer toolPath="/tools/markdown-to-pdf"> <ToolStructuredData toolPath="/tools/markdown-to-pdf" /><><MarkdownToPDF /></></ToolRouteExperienceServer></>;
}
