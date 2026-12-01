import { withToolMetadata } from "@/lib/toolMetadata";
import VolumeCalculator from "@/app/(main)/tools-compo/tools/shape-calculators/VolumeCalculator";

const CANONICAL = "https://toolstrek.vercel.app/tools/volume-calculator";

export const metadata = withToolMetadata("/tools/volume-calculator", {
  title: "Volume Calculator — 3D Shapes & Unit Conversion | ToolsTrek",
  description: "Calculate volume for prisms, cubes, cylinders, spheres, cones and pyramids. Convert metric and imperial units, estimate fill level, and see an interactive dimension diagram.",
  keywords: ["volume calculator", "volume of a cylinder", "volume of a sphere", "volume of a cone", "volume of a prism", "cubic unit converter", "container capacity calculator", "3d shape volume tool"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Volume Calculator | ToolsTrek", description: "Calculate 3D shape capacity with unit conversion, fill estimates and live diagrams.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Volume Calculator | ToolsTrek", description: "Estimate volume for common solids and convert cubic units in real time." },
});

export default function VolumeCalculatorPage() {
  return <VolumeCalculator />;
}
