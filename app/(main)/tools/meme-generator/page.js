import { withToolMetadata } from "@/lib/toolMetadata";
import MemeGeneratorStudio from "@/app/(main)/tools-compo/tools/meme-generator/MemeGeneratorStudio";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/meme-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/meme-generator"> <ToolStructuredData toolPath="/tools/meme-generator" /><div>
      <ToolPageShell>
        <MemeGeneratorStudio />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
