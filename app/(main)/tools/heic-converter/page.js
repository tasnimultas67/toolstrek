import { withToolMetadata } from "@/lib/toolMetadata";
import HeicConverter from "@/app/(main)/tools-compo/tools/HeicConverter";

const CANONICAL = "https://toolstrek.vercel.app/tools/heic-converter";
export const metadata = withToolMetadata("/tools/heic-converter", {
  alternates: { canonical: CANONICAL },
  title: "HEIC Converter — Convert HEIC to JPG, PNG & WebP | ToolsTrek",
  description: "Convert HEIC and HEIF photos to JPEG, PNG, or WebP in your browser. Customize quality and dimensions, process batches, and download a ZIP without uploading your photos.",
  keywords: ["heic converter", "heic to jpg", "heic to jpeg", "heic to png", "heic to webp", "heif converter", "iphone photo converter", "convert heic online"],
  openGraph: {
    title: "HEIC Converter — Convert HEIC to JPG, PNG & WebP | ToolsTrek",
    description: "Convert HEIC and HEIF photos locally with adjustable output quality, dimensions, and batch downloads.",
    url: CANONICAL,
    siteName: "ToolsTrek",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HEIC Converter | ToolsTrek",
    description: "Convert HEIC and HEIF photos to JPG, PNG, or WebP in your browser.",
  },
});

export default function HeicConverterPage() {
  return <HeicConverter />;
}
