import { withToolMetadata } from "@/lib/toolMetadata";
import SignPDF from "@/app/(main)/tools-compo/tools/SignPDF";

const url = "https://toolstrek.vercel.app/tools/sign-pdf";
const description = "Add a visible electronic signature to a PDF. Draw it, type a script-style name, or upload an image, position it on a page, and export locally in your browser.";

export const metadata = withToolMetadata("/tools/sign-pdf", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/sign-pdf" },
  title: "Sign PDF Online | ToolsTrek",
  description,
  keywords: ["sign PDF online", "add signature to PDF", "electronic signature PDF", "draw signature PDF", "type signature PDF"],
  openGraph: { title: "Sign PDF Online | ToolsTrek", description, url, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Sign PDF Online | ToolsTrek", description },
});

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Sign PDF - ToolsTrek", url, description, applicationCategory: "UtilitiesApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><SignPDF /></>;
}
