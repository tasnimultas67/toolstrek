import { withToolMetadata } from "@/lib/toolMetadata";
import PDFMerger from "../../tools-compo/PDFMerger";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/pdf-merger");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/pdf-merger"> <ToolStructuredData toolPath="/tools/pdf-merger" /><div>
      <PDFMerger />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
