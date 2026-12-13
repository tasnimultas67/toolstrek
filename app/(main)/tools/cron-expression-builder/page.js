import { withToolMetadata } from "@/lib/toolMetadata";
import CronExpressionBuilder from "@/app/(main)/tools-compo/tools/CronExpressionBuilder";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/cron-expression-builder");

export default function CronExpressionBuilderPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/cron-expression-builder"> <ToolStructuredData toolPath="/tools/cron-expression-builder" /><CronExpressionBuilder /></ToolRouteExperienceServer></>;
}
