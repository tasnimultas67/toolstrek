import { withToolMetadata } from "@/lib/toolMetadata";
import ImageCompressor from "@/app/(main)/tools-compo/tools/ImageCompressor";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/image-compressor");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/image-compressor"> <ToolStructuredData toolPath="/tools/image-compressor" /><div>
      <ImageCompressor />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
