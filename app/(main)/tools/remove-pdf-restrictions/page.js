import { withToolMetadata } from "@/lib/toolMetadata";
import PDFUnlocker from "@/app/(main)/tools-compo/tools/PDFUnlocker";

const url = "https://toolstrek.vercel.app/tools/remove-pdf-restrictions";
const description = "Audit and remove printing, copying, and editing restrictions from PDFs you are authorized to modify. The lossless qpdf engine runs in your browser and verifies the exported file.";

export const metadata = withToolMetadata("/tools/remove-pdf-restrictions", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/remove-pdf-restrictions" },
  title: "Remove PDF Restrictions | ToolsTrek",
  description,
  keywords: ["remove PDF restrictions", "unlock PDF permissions", "enable PDF printing", "enable PDF copying", "PDF permission remover", "unlock PDF editing"],
  openGraph: { title: "Remove PDF Restrictions | ToolsTrek", description, url, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Remove PDF Restrictions | ToolsTrek", description },
});

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Remove PDF Restrictions - ToolsTrek", url, description, applicationCategory: "UtilitiesApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><PDFUnlocker mode="restrictions" /></>;
}
