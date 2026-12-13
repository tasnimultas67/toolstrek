import { withToolMetadata } from "@/lib/toolMetadata";
import CropPDF from "../../tools-compo/tools/CropPDF";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/crop-pdf");

export default function CropPDFPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/crop-pdf"> <ToolStructuredData toolPath="/tools/crop-pdf" /><CropPDF /></ToolRouteExperienceServer></>;
}
