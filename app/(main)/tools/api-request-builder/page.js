import { withToolMetadata } from "@/lib/toolMetadata";
import ApiRequestBuilder from "@/app/(main)/tools-compo/tools/ApiRequestBuilder";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/api-request-builder");

export default function ApiRequestBuilderPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/api-request-builder"> <ToolStructuredData toolPath="/tools/api-request-builder" /><ApiRequestBuilder /></ToolRouteExperienceServer></>;
}
