import { withToolMetadata } from "@/lib/toolMetadata";
import PDFSplitPage from "@/app/(main)/tools-compo/tools/PDFSplitPage";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

// ToolsTrek SEO Metadata for PDF Splitter
export const metadata = withToolMetadata("/tools/pdf-split");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/pdf-split"> <ToolStructuredData toolPath="/tools/pdf-split" /><PDFSplitPage /></ToolRouteExperienceServer></>;
};

export default page;
