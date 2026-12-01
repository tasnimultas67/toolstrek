import { withToolMetadata } from "@/lib/toolMetadata";
import ProjectileMotionCalculator from "@/app/(main)/tools-compo/tools/geo-physics/ProjectileMotionCalculator";

const url = "https://toolstrek.vercel.app/tools/projectile-motion-calculator";
const description = "Calculate and plot projectile range, peak height, and flight time from launch speed, angle, start height, and gravity. Add adjustable quadratic drag, object properties, and wind.";

export const metadata = withToolMetadata("/tools/projectile-motion-calculator", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/projectile-motion-calculator" },
  title: "Projectile Motion Calculator | ToolsTrek",
  description,
  keywords: ["projectile motion calculator", "projectile range calculator", "projectile trajectory graph", "flight time calculator", "maximum projectile height", "projectile drag simulator"],
  openGraph: { title: "Projectile Motion Calculator | ToolsTrek", description, url, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Projectile Motion Calculator | ToolsTrek", description },
});

export default function Page() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebApplication", name: "Projectile Motion Calculator - ToolsTrek", url, description, applicationCategory: "EducationalApplication", operatingSystem: "All", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><ProjectileMotionCalculator /></>;
}
