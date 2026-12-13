import { withToolMetadata } from "@/lib/toolMetadata";
import CaseConverterClient from "./CaseConverterClient";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/case-converter");

export default function CaseConverterPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/case-converter"> <ToolStructuredData toolPath="/tools/case-converter" /><CaseConverterClient /></ToolRouteExperienceServer></>;
}
