import { withToolMetadata } from "@/lib/toolMetadata";
import RomanNumeralConverter from "@/app/(main)/tools-compo/tools/RomanNumeralConverter";

export const metadata = withToolMetadata("/tools/roman-numeral-converter", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/roman-numeral-converter" },
  title: "Roman Numeral Converter",
  description:
    "Convert numbers and Roman numerals in both directions, including extended overline notation up to 3,999,999. Batch-convert values, view step-by-step breakdowns, and export results.",
  keywords: [
    "roman numeral converter",
    "roman numerals",
    "arabic to roman",
    "roman to arabic",
    "roman numeral translator",
    "roman numbers",
    "roman digit calculator",
    "roman numeral reference table",
    "extended roman numerals",
    "overline roman numeral converter",
    "batch roman numeral converter",
    "ToolsTrek",
  ],
  openGraph: {
    title: "Roman Numeral Converter | ToolsTrek",
    description:
      "Convert standard and extended Roman numerals in both directions, with batch conversion and step-by-step breakdowns.",
    url: "https://toolstrek.vercel.app/tools/roman-numeral-converter",
    siteName: "ToolsTrek",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Roman Numeral Converter | ToolsTrek",
    description:
      "Convert standard and extended Roman numerals in both directions, with batch conversion, step-by-step breakdowns, and a full reference guide.",
  },
});

const page = () => {
  return (
    <div>
      <RomanNumeralConverter />
    </div>
  );
};

export default page;
