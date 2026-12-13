import { withToolMetadata } from "@/lib/toolMetadata";
import MediaFormatConverter from "@/app/(main)/tools-compo/tools/MediaFormatConverter";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/media-format-converter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/media-format-converter"> <ToolStructuredData toolPath="/tools/media-format-converter" /><ToolPageShell>
      <MediaFormatConverter />
    </ToolPageShell></ToolRouteExperienceServer></>
  );
};

export default page;
