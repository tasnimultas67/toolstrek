import { withToolMetadata } from "@/lib/toolMetadata";
import ConfigFileGenerator from "@/app/(main)/tools-compo/tools/config-file-generator/ConfigFileGenerator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/config-file-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/config-file-generator"> <ToolStructuredData toolPath="/tools/config-file-generator" /><div>
      <ToolPageShell>
        <ConfigFileGenerator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
