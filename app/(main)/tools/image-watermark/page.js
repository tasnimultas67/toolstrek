import { withToolMetadata } from "@/lib/toolMetadata";
import ImageWatermark from "@/app/(main)/tools-compo/tools/ImageWatermark";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/image-watermark");

const page = () => (
  <><ToolRouteExperienceServer toolPath="/tools/image-watermark"> <ToolStructuredData toolPath="/tools/image-watermark" /><div>
    <ImageWatermark />
  </div></ToolRouteExperienceServer></>
);

export default page;
