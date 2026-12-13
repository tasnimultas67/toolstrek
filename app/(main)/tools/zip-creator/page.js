import { withToolMetadata } from "@/lib/toolMetadata";
import ZipCreator from "@/app/(main)/tools-compo/tools/ZipCreator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/zip-creator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/zip-creator"> <ToolStructuredData toolPath="/tools/zip-creator" /><ZipCreator /></ToolRouteExperienceServer></>;
};

export default page;
