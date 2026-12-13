import { withToolMetadata } from "@/lib/toolMetadata";
import CombineFilesToPDFTool from "../../tools-compo/tools/CombineFilesToPDFTool";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

// SEO Metadata for the Combine Files to PDF Tool
export const metadata = withToolMetadata("/tools/combine-files-to-pdf");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/combine-files-to-pdf"> <ToolStructuredData toolPath="/tools/combine-files-to-pdf" /><main>
      <CombineFilesToPDFTool />
    </main></ToolRouteExperienceServer></>
  );
};

export default page;
