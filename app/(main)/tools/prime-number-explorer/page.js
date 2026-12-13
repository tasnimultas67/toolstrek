import { withToolMetadata } from "@/lib/toolMetadata";
import PrimeNumberExplorer from "@/app/(main)/tools-compo/tools/prime-number-explorer/PrimeNumberExplorer";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/prime-number-explorer");

export default function PrimeNumberExplorerPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/prime-number-explorer"> <ToolStructuredData toolPath="/tools/prime-number-explorer" /><PrimeNumberExplorer /></ToolRouteExperienceServer></>;
}
