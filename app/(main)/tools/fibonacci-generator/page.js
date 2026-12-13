import { withToolMetadata } from "@/lib/toolMetadata";
import FibonacciGenerator from "@/app/(main)/tools-compo/tools/fibonacci-generator/FibonacciGenerator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/fibonacci-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/fibonacci-generator"> <ToolStructuredData toolPath="/tools/fibonacci-generator" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <FibonacciGenerator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
