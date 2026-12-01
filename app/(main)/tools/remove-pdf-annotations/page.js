import { withToolMetadata } from "@/lib/toolMetadata";
import RemovePDFAnnotations from "@/app/(main)/tools-compo/tools/RemovePDFAnnotations";

const url = "https://toolstrek.vercel.app/tools/remove-pdf-annotations";
const description = "Remove comments, highlights, drawings, stamps, or links from PDF pages. Select annotation types and page ranges, preserve form fields, verify the output, and download locally.";

export const metadata = withToolMetadata("/tools/remove-pdf-annotations", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/remove-pdf-annotations" },
  title: "Remove PDF Annotations | ToolsTrek",
  description,
  keywords: ["remove PDF annotations", "delete comments from PDF", "remove highlights PDF", "PDF markup remover", "remove PDF links", "PDF annotation cleaner"],
  openGraph: { title: "Remove PDF Annotations | ToolsTrek", description, url, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Remove PDF Annotations | ToolsTrek", description },
});

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Remove PDF Annotations - ToolsTrek", url, description, applicationCategory: "UtilitiesApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><RemovePDFAnnotations /></>;
}
