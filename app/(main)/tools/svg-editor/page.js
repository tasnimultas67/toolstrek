import { withToolMetadata } from "@/lib/toolMetadata";
import SVGEditor from "@/app/(main)/tools-compo/tools/SVGEditor";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/svg-editor");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/svg-editor"> <ToolStructuredData toolPath="/tools/svg-editor" /><div>
      <SVGEditor />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
