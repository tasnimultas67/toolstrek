import { withToolMetadata } from "@/lib/toolMetadata";
import CssUnitConverter from "@/app/(main)/tools-compo/tools/CssUnitConverter";
import React from "react";

export const metadata = withToolMetadata("/tools/css-unit-converter", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/css-unit-converter" },
  title: "CSS Unit Converter — px, rem, em, vw, vh & More",
  description:
    "Convert CSS units with custom root font, parent size and viewport values. See a px-to-rem table and convert an entire stylesheet in your browser.",
});

const page = () => {
  return (
    <div>
      <CssUnitConverter />
    </div>
  );
};

export default page;
