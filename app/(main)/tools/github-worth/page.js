import { withToolMetadata } from "@/lib/toolMetadata";
import GitHubWorth from "@/app/(main)/tools-compo/tools/GitHubWorth";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/github-worth");

export default function GitHubWorthPage() {
  return (
    <ToolRouteExperienceServer toolPath="/tools/github-worth">
      <ToolStructuredData toolPath="/tools/github-worth" />
      <GitHubWorth />
    </ToolRouteExperienceServer>
  );
}
