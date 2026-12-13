import { withToolMetadata } from "@/lib/toolMetadata";
import ImageCropper from "@/app/(main)/tools-compo/tools/image-cropper/ImageCropper";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/image-cropper");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/image-cropper"> <ToolStructuredData toolPath="/tools/image-cropper" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <ImageCropper />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
