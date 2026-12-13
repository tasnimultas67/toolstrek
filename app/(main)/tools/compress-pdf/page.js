import { withToolMetadata } from "@/lib/toolMetadata";
import CompressPDFTool from "../../tools-compo/tools/CompressPDFTool";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

// This object defines the SEO metadata for the page
export const metadata = withToolMetadata("/tools/compress-pdf");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/compress-pdf"> <ToolStructuredData toolPath="/tools/compress-pdf" /><CompressPDFTool /></ToolRouteExperienceServer></>;
};

export default page;
