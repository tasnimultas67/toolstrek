import { withToolMetadata } from "@/lib/toolMetadata";
import QuadraticEquation from "@/app/(main)/tools-compo/tools/quadratic-equation/QuadraticEquation";

const pageUrl = "https://toolstrek.vercel.app/tools/quadratic-equation";
const description = "Solve ax² + bx + c = 0 with exact rational or radical roots, discriminant analysis, vertex, axis of symmetry and a responsive live parabola graph with every step shown.";

export const metadata = withToolMetadata("/tools/quadratic-equation", {
  title: "Quadratic Equation Solver with Graph and Steps",
  description,
  keywords: ["quadratic equation solver", "quadratic formula calculator", "solve ax2 bx c", "quadratic equation graph", "discriminant calculator", "parabola vertex calculator", "exact quadratic roots", "quadratic equation with steps", "ToolsTrek"],
  alternates: { canonical: "https://toolstrek.vercel.app/tools/quadratic-equation" },
  openGraph: { title: "Quadratic Equation Solver with Graph and Steps | ToolsTrek", description, url: pageUrl, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Quadratic Equation Solver | ToolsTrek", description },
});

export default function QuadraticEquationPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Quadratic Equation Solver with Graph and Steps",
        description,
        url: pageUrl,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: ["Solve quadratic equations with integer and decimal coefficients", "Show exact rational and radical roots", "Classify roots using the discriminant", "Calculate vertex, axis of symmetry and intercept", "Plot a responsive live parabola", "Adjust graph center, zoom, resolution and markers", "Show every line of working"],
      }) }} />
      <QuadraticEquation />
    </>
  );
}
