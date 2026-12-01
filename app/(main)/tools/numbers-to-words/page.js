import { withToolMetadata } from "@/lib/toolMetadata";
import NumbersToWords from "@/app/(main)/tools-compo/tools/NumbersToWords";
import React from "react";

const description =
  "Convert whole numbers up to 66 digits in Western numbering or 21 digits in Bangladeshi/Indian numbering into words. Format decimals and currencies with customizable spelling, rounding, and hyphen options.";

export const metadata = withToolMetadata("/tools/numbers-to-words", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/numbers-to-words" },
  title: "Number to Words Converter",
  description,
  keywords: [
    "number to words",
    "number converter",
    "large number to words",
    "billions to words",
    "trillions to words",
    "Bangladeshi/Indian numbering system",
    "currency amount in words",
    "online utility",
    "ToolsTrek",
    "privacy-focused",
  ],
  metadataBase: new URL("https://toolstrek.vercel.app"),
  openGraph: {
    title: "Number to Words Converter | ToolsTrek",
    description,
    url: "https://toolstrek.vercel.app/tools/numbers-to-words",
    siteName: "ToolsTrek",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Number to Words Converter | ToolsTrek",
    description,
  },
});

const Page = () => {
  return (
    <div className="">
      <NumbersToWords />
    </div>
  );
};

export default Page;
