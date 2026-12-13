import { withToolMetadata } from "@/lib/toolMetadata";
import ColorPaletteExtractor from "@/app/(main)/tools-compo/tools/ColorPaletteExtractor";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/color-palette-extractor");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/color-palette-extractor"> <ToolStructuredData toolPath="/tools/color-palette-extractor" /><div>
      {/* Structured data for SEO */}
      <ColorPaletteExtractor />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
