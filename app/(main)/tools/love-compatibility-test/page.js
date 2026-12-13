import { withToolMetadata } from "@/lib/toolMetadata";
import LoveCompatibilityTest from "@/app/(main)/tools-compo/tools/LoveCompatibilityTest";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/love-compatibility-test");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/love-compatibility-test"> <ToolStructuredData toolPath="/tools/love-compatibility-test" /><LoveCompatibilityTest /></ToolRouteExperienceServer></>;
};

export default page;
