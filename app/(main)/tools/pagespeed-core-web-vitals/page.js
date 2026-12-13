import { withToolMetadata } from "@/lib/toolMetadata";
import PageSpeedCoreWebVitals from "@/app/(main)/tools-compo/tools/PageSpeedCoreWebVitals";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/pagespeed-core-web-vitals");

export default function PageSpeedCoreWebVitalsPage() {
  return <><ToolRouteExperienceServer toolPath="/tools/pagespeed-core-web-vitals"> <ToolStructuredData toolPath="/tools/pagespeed-core-web-vitals" /><PageSpeedCoreWebVitals /></ToolRouteExperienceServer></>;
}
