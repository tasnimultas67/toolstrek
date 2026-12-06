import { withToolMetadata } from "@/lib/toolMetadata";
import WhiteNoiseGenerator from "@/app/(main)/tools-compo/tools/WhiteNoiseGenerator";
import React from "react";

export const metadata = withToolMetadata("/tools/white-noise-generator", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/white-noise-generator" },
  title: "White Noise Generator — Pink, Brown, Blue & Violet",
  description:
    "Generate white, pink, brown, blue or violet noise in your browser with tone filtering, volume control, listening presets and a fading sleep timer.",
});

const page = () => {
  return (
    <div>
      <WhiteNoiseGenerator />
    </div>
  );
};

export default page;
