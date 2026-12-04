import { withToolMetadata } from "@/lib/toolMetadata";
import RubiksCubeSolver from "@/app/(main)/tools-compo/tools/rubiks-cube-solver/RubiksCubeSolver";

const CANONICAL = "https://toolstrek.vercel.app/tools/rubiks-cube-solver";

export const metadata = withToolMetadata("/tools/rubiks-cube-solver", {
  title: "Rubik's Cube Solver — Solve a 3×3 Step by Step | ToolsTrek",
  description: "Solve a 3×3 Rubik's Cube from entered colors, a camera scan or a scramble. Check the cube, follow a verified move-by-move solution on an interactive 3D view, and learn the beginner method.",
  keywords: ["Rubik's cube solver", "Rubiks cube solver", "3x3 cube solver", "solve Rubik's cube", "cube scramble solver", "Rubik's cube moves", "online cube solver", "step by step cube solution"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Rubik's Cube Solver | ToolsTrek", description: "Enter or scan a 3×3 cube and follow a checked solution one move at a time.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Rubik's Cube Solver | ToolsTrek", description: "Solve a 3×3 cube and follow the moves on an interactive 3D view." },
});

export default function RubiksCubeSolverPage() {
  return <RubiksCubeSolver />;
}
