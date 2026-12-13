import { withToolMetadata } from "@/lib/toolMetadata";
import ImageToText from "@/app/(main)/tools-compo/tools/ImageToText";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

// ToolsTrek SEO Metadata for Image to Text (OCR)
export const metadata = withToolMetadata("/tools/image-to-text");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/image-to-text"> <ToolStructuredData toolPath="/tools/image-to-text" /><div>
      <ImageToText />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
