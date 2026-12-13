import { withToolMetadata } from "@/lib/toolMetadata";
import CollageMaker from "@/app/(main)/tools-compo/tools/CollageMaker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/collage-maker");

const page = () => (
  <><ToolRouteExperienceServer toolPath="/tools/collage-maker"> <ToolStructuredData toolPath="/tools/collage-maker" /><div>
    <CollageMaker />
  </div></ToolRouteExperienceServer></>
);

export default page;
