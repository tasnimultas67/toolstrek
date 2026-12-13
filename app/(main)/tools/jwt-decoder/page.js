import { withToolMetadata } from "@/lib/toolMetadata";
import JWTDecoder from "@/app/(main)/tools-compo/tools/JWTDecoder";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/jwt-decoder");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/jwt-decoder"> <ToolStructuredData toolPath="/tools/jwt-decoder" /><div>
      <JWTDecoder />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
