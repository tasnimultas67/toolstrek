import { withToolMetadata } from "@/lib/toolMetadata";
import PdfOcrExtractor from "@/app/(main)/tools-compo/tools/PdfOcrExtractor";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/pdf-ocr-text-extractor");

export default function PdfOcrExtractorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/pdf-ocr-text-extractor"> <ToolStructuredData toolPath="/tools/pdf-ocr-text-extractor" /><PdfOcrExtractor /></ToolRouteExperienceServer></>;
}
