import { withToolMetadata } from "@/lib/toolMetadata";
import { BandwidthCalculator } from "@/app/(main)/tools-compo/tools/calculator-studios/CalculatorStudios";

const CANONICAL = "https://toolstrek.vercel.app/tools/bandwidth-calculator";

export const metadata = withToolMetadata("/tools/bandwidth-calculator", {
  title: "Bandwidth Calculator — File Transfer Time & Speed | ToolsTrek",
  description: "Estimate download or upload time from file size, connection speed and optional network overhead. Convert bytes and bits correctly with a clear, responsive bandwidth calculator.",
  keywords: ["bandwidth calculator", "download time calculator", "upload time calculator", "file transfer time", "data transfer calculator", "internet speed calculator", "GB to Mbps calculator", "download speed estimate"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Bandwidth Calculator | ToolsTrek", description: "Estimate data transfer time from file size, internet speed and optional overhead.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Bandwidth Calculator | ToolsTrek", description: "Calculate download and upload time with unit conversion and overhead adjustment." },
});

export default function BandwidthPage() {
  return <BandwidthCalculator />;
}
