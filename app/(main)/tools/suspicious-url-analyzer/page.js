import { withToolMetadata } from "@/lib/toolMetadata";
import SuspiciousUrlAnalyzer from "@/app/(main)/tools-compo/tools/suspicious-url-analyzer/SuspiciousUrlAnalyzer";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/suspicious-url-analyzer");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/suspicious-url-analyzer"> <ToolStructuredData toolPath="/tools/suspicious-url-analyzer" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <SuspiciousUrlAnalyzer />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
