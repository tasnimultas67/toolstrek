import { withToolMetadata } from "@/lib/toolMetadata";
import MatrixCalculator from "@/app/(main)/tools-compo/tools/matrix-calculator/MatrixCalculator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/matrix-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/matrix-calculator"> <ToolStructuredData toolPath="/tools/matrix-calculator" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <MatrixCalculator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
