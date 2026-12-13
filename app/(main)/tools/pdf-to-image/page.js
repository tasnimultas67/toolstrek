import { withToolMetadata } from "@/lib/toolMetadata";
import PdfToImage from "@/app/(main)/tools-compo/tools/PdfToImage";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

// ToolsTrek SEO Metadata for PDF to Image
export const metadata = withToolMetadata("/tools/pdf-to-image");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/pdf-to-image"> <ToolStructuredData toolPath="/tools/pdf-to-image" /><main>
      <PdfToImage />
    </main></ToolRouteExperienceServer></>
  );
};

export default page;
