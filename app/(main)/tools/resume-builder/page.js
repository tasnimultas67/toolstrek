import { withToolMetadata } from "@/lib/toolMetadata";
import ResumeBuilderStudio from "@/app/(main)/tools-compo/tools/resume-builder/ResumeBuilderStudio";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/resume-builder");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/resume-builder"> <ToolStructuredData toolPath="/tools/resume-builder" /><div>
      <ToolPageShell>
        <ResumeBuilderStudio />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
