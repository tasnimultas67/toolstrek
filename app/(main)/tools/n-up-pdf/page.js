import { withToolMetadata } from "@/lib/toolMetadata";
import NUpPDFTool from "../../tools-compo/tools/NUpPDFTool";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

// SEO Metadata for the N-Up PDF Tool
export const metadata = withToolMetadata("/tools/n-up-pdf");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/n-up-pdf"> <ToolStructuredData toolPath="/tools/n-up-pdf" /><main>
      <NUpPDFTool />
    </main></ToolRouteExperienceServer></>
  );
};

export default page;
