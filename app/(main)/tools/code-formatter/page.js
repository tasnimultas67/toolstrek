import { withToolMetadata } from "@/lib/toolMetadata";
import CodeFormatter from "@/app/(main)/tools-compo/tools/CodeFormatter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/code-formatter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/code-formatter"> <ToolStructuredData toolPath="/tools/code-formatter" /><div>
      <CodeFormatter />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
