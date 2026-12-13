import { withToolMetadata } from "@/lib/toolMetadata";
import PDFReorderPages from "@/app/(main)/tools-compo/tools/PDFReorderPages";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

// ToolsTrek SEO Metadata for PDF Reorder
export const metadata = withToolMetadata("/tools/pdf-reorder");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/pdf-reorder"> <ToolStructuredData toolPath="/tools/pdf-reorder" /><main>
      <PDFReorderPages />
    </main></ToolRouteExperienceServer></>
  );
};

export default page;
