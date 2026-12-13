import { withToolMetadata } from "@/lib/toolMetadata";
import JSONEditor from "@/app/(main)/tools-compo/tools/JSONEditor";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/json-editor");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/json-editor"> <ToolStructuredData toolPath="/tools/json-editor" /><div>
      <JSONEditor />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
