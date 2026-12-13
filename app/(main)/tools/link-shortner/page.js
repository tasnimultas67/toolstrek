import { withToolMetadata } from "@/lib/toolMetadata";
import ShortenerForm from "@/app/(main)/tools-compo/ShortenerForm";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";
export const metadata = withToolMetadata("/tools/link-shortner");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/link-shortner"> <ToolStructuredData toolPath="/tools/link-shortner" /><ShortenerForm /></ToolRouteExperienceServer></>;
};

export default page;
