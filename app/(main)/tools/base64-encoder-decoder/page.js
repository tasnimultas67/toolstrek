import { withToolMetadata } from "@/lib/toolMetadata";
import Base64Nexus from "@/app/(main)/tools-compo/tools/Base64Nexus";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/base64-encoder-decoder");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/base64-encoder-decoder"> <ToolStructuredData toolPath="/tools/base64-encoder-decoder" /><div>
      <Base64Nexus />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
