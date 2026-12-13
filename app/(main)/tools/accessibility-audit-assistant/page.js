import { withToolMetadata } from "@/lib/toolMetadata";
import AccessibilityAuditAssistant from "@/app/(main)/tools-compo/tools/AccessibilityAuditAssistant";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/accessibility-audit-assistant");

export default function AccessibilityAuditAssistantPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/accessibility-audit-assistant"> <ToolStructuredData toolPath="/tools/accessibility-audit-assistant" /><AccessibilityAuditAssistant /></ToolRouteExperienceServer></>;
}
