import { withToolMetadata } from "@/lib/toolMetadata";
import LetterheadMaker from "@/app/(main)/tools-compo/tools/letterhead-maker/LetterheadMaker";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/letterhead-maker");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/letterhead-maker"> <ToolStructuredData toolPath="/tools/letterhead-maker" /><div>
      <ToolPageShell>
        <LetterheadMaker />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
