import { withToolMetadata } from "@/lib/toolMetadata";
import PageSpeedCoreWebVitals from "@/app/(main)/tools-compo/tools/PageSpeedCoreWebVitals";

const CANONICAL = "https://toolstrek.vercel.app/tools/pagespeed-core-web-vitals";

export const metadata = withToolMetadata("/tools/pagespeed-core-web-vitals", {
  title: "PageSpeed & Core Web Vitals Analyzer | ToolsTrek",
  description: "Analyze a public URL with Google PageSpeed Insights. Compare mobile and desktop Lighthouse scores, inspect lab metrics and opportunities, and view CrUX field data when available.",
  keywords: ["pagespeed analyzer", "core web vitals checker", "google pagespeed insights", "lighthouse performance audit", "website speed test", "LCP checker", "CLS checker", "INP checker", "mobile page speed", "web performance analyzer"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "PageSpeed & Core Web Vitals Analyzer | ToolsTrek", description: "Run mobile and desktop Lighthouse audits and review Core Web Vitals when field data is available.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "PageSpeed & Core Web Vitals Analyzer | ToolsTrek", description: "Inspect Google Lighthouse scores, performance metrics, and opportunities." },
});

export default function PageSpeedCoreWebVitalsPage() {
  return <PageSpeedCoreWebVitals />;
}
