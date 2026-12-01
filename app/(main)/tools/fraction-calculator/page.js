import { withToolMetadata } from "@/lib/toolMetadata";
import FractionCalculator from "@/app/(main)/tools-compo/tools/fraction-calculator/FractionCalculator";

const pageUrl = "https://toolstrek.vercel.app/tools/fraction-calculator";
const description = "Add, subtract, multiply, divide and simplify fractions with exact arithmetic. See the working, mixed-number form, exact terminating decimal, configurable decimal approximation, percent and live number line.";

export const metadata = withToolMetadata("/tools/fraction-calculator", {
  title: "Fraction Calculator with Steps",
  description,
  keywords: ["fraction calculator", "fraction calculator with steps", "add fractions", "subtract fractions", "multiply fractions", "divide fractions", "simplify fractions", "mixed number calculator", "fraction to decimal", "fraction to percent", "ToolsTrek"],
  alternates: { canonical: "https://toolstrek.vercel.app/tools/fraction-calculator" },
  openGraph: { title: "Fraction Calculator with Steps | ToolsTrek", description, url: pageUrl, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Fraction Calculator | ToolsTrek", description },
});

export default function FractionCalculatorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Fraction Calculator with Steps",
        description,
        url: pageUrl,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: ["Add, subtract, multiply and divide fractions", "Parse fractions, decimals, integers and mixed numbers", "Reduce results using exact integer arithmetic", "Show line-by-line working", "Convert to mixed number, decimal and percent", "Plot inputs and results on a live number line"],
      }) }} />
      <FractionCalculator />
    </>
  );
}
