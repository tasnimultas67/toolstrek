import { withToolMetadata } from "@/lib/toolMetadata";
import DnsEmailAuthChecker from "@/app/(main)/tools-compo/tools/DnsEmailAuthChecker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/dns-email-auth-checker");

export default function DnsEmailAuthCheckerPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/dns-email-auth-checker"> <ToolStructuredData toolPath="/tools/dns-email-auth-checker" /><DnsEmailAuthChecker /></ToolRouteExperienceServer></>;
}
