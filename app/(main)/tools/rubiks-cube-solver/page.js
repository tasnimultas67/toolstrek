import { withToolMetadata } from "@/lib/toolMetadata";
import RubiksCubeSolver from "@/app/(main)/tools-compo/tools/rubiks-cube-solver/RubiksCubeSolver";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/rubiks-cube-solver");

export default function RubiksCubeSolverPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/rubiks-cube-solver"> <ToolStructuredData toolPath="/tools/rubiks-cube-solver" /><RubiksCubeSolver /></ToolRouteExperienceServer></>;
}
