import { withToolMetadata } from "@/lib/toolMetadata";
import MarkdownToPDF from "@/app/(main)/tools-compo/tools/MarkdownToPDF";

const url = "https://toolstrek.vercel.app/tools/markdown-to-pdf";
const description = "Convert Markdown files into paginated PDFs with GitHub Flavored Markdown, syntax-highlighted code, tables, task lists, custom page layouts, typography, and local browser rendering.";

export const metadata = withToolMetadata("/tools/markdown-to-pdf", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/markdown-to-pdf" },
  title: "Markdown to PDF Converter | ToolsTrek",
  description,
  keywords: ["Markdown to PDF", "convert Markdown to PDF", "GFM to PDF", "Markdown PDF export", "Markdown document converter", "syntax highlighted PDF"],
  openGraph: { title: "Markdown to PDF Converter | ToolsTrek", description, url, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Markdown to PDF Converter | ToolsTrek", description },
});

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Markdown to PDF - ToolsTrek", url, description, applicationCategory: "DeveloperApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><MarkdownToPDF /></>;
}
