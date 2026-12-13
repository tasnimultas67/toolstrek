import { withToolMetadata } from "@/lib/toolMetadata";
import FactorialCalculator from "@/app/(main)/tools-compo/tools/factorial-calculator/FactorialCalculator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/factorial-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/factorial-calculator"> <ToolStructuredData toolPath="/tools/factorial-calculator" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <FactorialCalculator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
