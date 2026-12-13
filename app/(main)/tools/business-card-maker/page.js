import { withToolMetadata } from "@/lib/toolMetadata";
import BusinessCardMaker from "@/app/(main)/tools-compo/tools/business-card-maker/BusinessCardMaker";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/business-card-maker");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/business-card-maker"> <ToolStructuredData toolPath="/tools/business-card-maker" /><div>
      <ToolPageShell>
        <BusinessCardMaker />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
