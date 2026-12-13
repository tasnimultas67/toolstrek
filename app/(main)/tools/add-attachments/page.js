import { withToolMetadata } from "@/lib/toolMetadata";
import AddAttachmentsTool from "../../tools-compo/tools/AddAttachmentsTool";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

// SEO Metadata for the Add Attachments Tool
export const metadata = withToolMetadata("/tools/add-attachments");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/add-attachments"> <ToolStructuredData toolPath="/tools/add-attachments" /><main>
      <AddAttachmentsTool />
    </main></ToolRouteExperienceServer></>
  );
};

export default page;
