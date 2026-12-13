import { withToolMetadata } from "@/lib/toolMetadata";
import MatrixGenerator from "@/app/(main)/tools-compo/tools/matrix-generator/MatrixGenerator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/matrix-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/matrix-generator"> <ToolStructuredData toolPath="/tools/matrix-generator" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <MatrixGenerator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
