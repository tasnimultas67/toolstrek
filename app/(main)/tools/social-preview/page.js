import { withToolMetadata } from "@/lib/toolMetadata";
import SocialPreview from "./SocialPreview";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/social-preview");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/social-preview"> <ToolStructuredData toolPath="/tools/social-preview" /><div>
      <SocialPreview />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
