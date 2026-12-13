import { withToolMetadata } from "@/lib/toolMetadata";
import PassportPhotoMaker from "@/app/(main)/tools-compo/tools/passport-photo-maker/PassportPhotoMaker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/passport-photo-maker");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/passport-photo-maker"> <ToolStructuredData toolPath="/tools/passport-photo-maker" /><div>
      <PassportPhotoMaker />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
