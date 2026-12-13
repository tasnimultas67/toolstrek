import { withToolMetadata } from "@/lib/toolMetadata";
import TextDiffChecker from "@/app/(main)/tools-compo/tools/TextDiffChecker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/text-diff");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/text-diff"> <ToolStructuredData toolPath="/tools/text-diff" /><div>
      <TextDiffChecker />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
