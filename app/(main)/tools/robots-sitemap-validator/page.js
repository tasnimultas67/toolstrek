import { withToolMetadata } from "@/lib/toolMetadata";
import RobotsSitemapValidator from "@/app/(main)/tools-compo/tools/RobotsSitemapValidator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/robots-sitemap-validator");

export default function RobotsSitemapValidatorPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/robots-sitemap-validator"> <ToolStructuredData toolPath="/tools/robots-sitemap-validator" /><RobotsSitemapValidator /></ToolRouteExperienceServer></>;
}
