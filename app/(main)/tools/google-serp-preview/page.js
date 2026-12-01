import { withToolMetadata } from "@/lib/toolMetadata";
import GoogleSerpPreview from "@/app/(main)/tools-compo/tools/GoogleSerpPreview";

const CANONICAL = "https://toolstrek.vercel.app/tools/google-serp-preview";

export const metadata = withToolMetadata("/tools/google-serp-preview", {
  alternates: { canonical: CANONICAL },
  title: "Google SERP Preview Tool — Pixel-Width Snippet Tester | ToolsTrek",
  description:
    "Preview a Google-style search result with browser-measured pixel-width truncation. Edit your title, meta description, URL, typography, and desktop or mobile layout. Free and 100% client-side.",
  keywords: [
    "google serp preview",
    "serp preview tool",
    "google search result preview",
    "meta title preview",
    "meta description preview",
    "seo snippet preview",
    "pixel width title checker",
    "serp simulator",
    "google title truncation checker",
    "meta description pixel checker",
    "desktop mobile serp preview",
    "seo tools",
  ],
  openGraph: {
    title: "Google SERP Preview Tool — Pixel-Width Snippet Tester | ToolsTrek",
    description:
      "Check how a title and meta description fit in a Google-style result with real browser pixel measurement. Compare desktop and mobile. Text stays on your device.",
    url: CANONICAL,
    siteName: "ToolsTrek",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Google SERP Preview Tool | ToolsTrek",
    description:
      "Preview search snippets with pixel-width truncation, live desktop and mobile views, and customizable typography. 100% client-side.",
  },
});

export default function GoogleSerpPreviewPage() {
  return <GoogleSerpPreview />;
}
