import { withToolMetadata } from "@/lib/toolMetadata";
import ImageEditor from "@/app/(main)/tools-compo/tools/ImageEditor";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/image-editor");

const page = () => (
  <><ToolRouteExperienceServer toolPath="/tools/image-editor"> <ToolStructuredData toolPath="/tools/image-editor" /><div>
    <ImageEditor />
  </div></ToolRouteExperienceServer></>
);

export default page;
