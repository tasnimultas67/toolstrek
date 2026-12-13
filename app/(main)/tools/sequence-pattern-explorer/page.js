import { withToolMetadata } from "@/lib/toolMetadata";
import SequencePatternExplorer from "@/app/(main)/tools-compo/tools/sequence-pattern-explorer/SequencePatternExplorer";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/sequence-pattern-explorer");

export default function SequencePatternExplorerPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/sequence-pattern-explorer"> <ToolStructuredData toolPath="/tools/sequence-pattern-explorer" /><SequencePatternExplorer /></ToolRouteExperienceServer></>;
}
