import { withToolMetadata } from "@/lib/toolMetadata";
import GifMaker from "@/app/(main)/tools-compo/tools/GifMaker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/gif-maker");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/gif-maker"> <ToolStructuredData toolPath="/tools/gif-maker" /><GifMaker /></ToolRouteExperienceServer></>;
};

export default page;
