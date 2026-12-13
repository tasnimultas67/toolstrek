import { withToolMetadata } from "@/lib/toolMetadata";
import MorseCodeDecoder from "@/app/(main)/tools-compo/tools/MorseCodeDecoder";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/morse-code-decoder");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/morse-code-decoder"> <ToolStructuredData toolPath="/tools/morse-code-decoder" /><div>
      <MorseCodeDecoder />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
