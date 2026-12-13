import { withToolMetadata } from "@/lib/toolMetadata";
import TrekGlyphEncoderDecoder from "@/app/(main)/tools-compo/tools/TrekGlyphEncoderDecoder";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/trekglyph-encoder-decoder");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/trekglyph-encoder-decoder"> <ToolStructuredData toolPath="/tools/trekglyph-encoder-decoder" /><div>
      <TrekGlyphEncoderDecoder />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
