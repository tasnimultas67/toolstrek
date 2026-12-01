import { withToolMetadata } from "@/lib/toolMetadata";
import IsItDown from "@/app/(main)/tools-compo/tools/is-it-down/IsItDown";

const pageUrl = "https://toolstrek.vercel.app/tools/is-it-down";
const description = "Check whether a website responds from your device and the ToolsTrek server region. Inspect HTTP status, response time, DNS resolution, redirects, TLS details, and repeated probes.";

export const metadata = withToolMetadata("/tools/is-it-down", {
  title: "Is It Down? Website Availability Checker",
  description,
  keywords: ["is it down", "website down checker", "website availability checker", "site status checker", "website response time", "HTTP status checker", "check website uptime", "ToolsTrek"],
  alternates: { canonical: "https://toolstrek.vercel.app/tools/is-it-down" },
  openGraph: { title: "Is It Down? Website Availability Checker | ToolsTrek", description, url: pageUrl, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Is It Down? | ToolsTrek", description },
});

export default function IsItDownPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Is It Down? Website Availability Checker",
        description,
        url: pageUrl,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: ["Compare browser-side and server-region reachability", "Inspect HTTP status and response timing", "Measure DNS lookup time and resolved address", "Inspect redirects, TLS protocol and certificate status", "Repeat up to three checks and view a session chart", "No API key required"],
      }) }} />
      <IsItDown />
    </>
  );
}
