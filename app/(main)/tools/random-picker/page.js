import { withToolMetadata } from "@/lib/toolMetadata";
import RandomPicker from "@/app/(main)/tools-compo/tools/random-picker/RandomPicker";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/random-picker");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/random-picker"> <ToolStructuredData toolPath="/tools/random-picker" /><div>
      <ToolPageShell>
        <RandomPicker />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
