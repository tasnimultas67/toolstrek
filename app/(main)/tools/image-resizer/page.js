import { withToolMetadata } from "@/lib/toolMetadata";
import ImageResizer from "@/app/(main)/tools-compo/tools/ImageResizer";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/image-resizer");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/image-resizer"> <ToolStructuredData toolPath="/tools/image-resizer" /><ImageResizer /></ToolRouteExperienceServer></>;
};

export default page;
