import { withToolMetadata } from "@/lib/toolMetadata";
import CookingConverter from "@/app/(main)/tools-compo/tools/CookingConverter";

const CANONICAL = "https://toolstrek.vercel.app/tools/cooking-converter";
export const metadata = withToolMetadata("/tools/cooking-converter", {
  alternates: { canonical: CANONICAL },
  title: "Cooking Converter & Recipe Measurement Scaler | ToolsTrek",
  description: "Convert kitchen volume, weight, ingredient measures, and oven temperatures. Scale recipe quantities by servings and customize density and precision.",
  keywords: ["cooking converter", "kitchen measurement converter", "cups to grams", "recipe converter", "cooking measurement calculator", "oven temperature converter"],
  openGraph: { title: "Cooking Converter & Recipe Measurement Scaler | ToolsTrek", description: "Convert kitchen measurements and scale recipe quantities.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Cooking Converter | ToolsTrek", description: "Convert cups, grams, ounces, temperature, and more." },
});

export default function CookingConverterPage() {
  return <CookingConverter />;
}
