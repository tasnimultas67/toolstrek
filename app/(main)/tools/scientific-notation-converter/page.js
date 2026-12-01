import { withToolMetadata } from "@/lib/toolMetadata";
import ScientificNotationConverter from "@/app/(main)/tools-compo/tools/scientific-notation-converter/ScientificNotationConverter";

const CANONICAL = "https://toolstrek.vercel.app/tools/scientific-notation-converter";

export const metadata = withToolMetadata("/tools/scientific-notation-converter", {
  title: "Scientific Notation Converter — Significant Figures | ToolsTrek",
  description: "Convert large or small decimal values into scientific, engineering and E notation. Control significant figures and rounding, and compare decimal expansions on a magnitude scale.",
  keywords: ["scientific notation converter", "engineering notation converter", "E notation converter", "significant figures converter", "decimal to scientific notation", "scientific notation calculator", "large number notation", "small number notation"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Scientific Notation Converter | ToolsTrek", description: "Compare scientific, engineering and E notation with customizable significant figures.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Scientific Notation Converter | ToolsTrek", description: "Convert values with configurable precision, rounding and notation formats." },
});

export default function ScientificNotationConverterPage() {
  return <ScientificNotationConverter />;
}
