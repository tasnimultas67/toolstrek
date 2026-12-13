import { withToolMetadata } from "@/lib/toolMetadata";
import BrailleDecoder from "@/app/(main)/tools-compo/tools/BrailleDecoder";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/braille-decoder");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/braille-decoder"> <ToolStructuredData toolPath="/tools/braille-decoder" /><div>
      <BrailleDecoder />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
