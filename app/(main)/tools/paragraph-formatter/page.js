import { withToolMetadata } from "@/lib/toolMetadata";
import ParagraphFormatter from "@/app/(main)/tools-compo/tools/ParagraphFormatter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/paragraph-formatter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/paragraph-formatter"> <ToolStructuredData toolPath="/tools/paragraph-formatter" /><div>
      <ParagraphFormatter />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
