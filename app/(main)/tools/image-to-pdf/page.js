import { withToolMetadata } from "@/lib/toolMetadata";
import ImageToPDF from "../../tools-compo/tools/ImageToPDF";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/image-to-pdf");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/image-to-pdf"> <ToolStructuredData toolPath="/tools/image-to-pdf" /><div>
      <ImageToPDF />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
