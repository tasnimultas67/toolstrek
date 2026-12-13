import { withToolMetadata } from "@/lib/toolMetadata";
import PrintSizeCalculator from "@/app/(main)/tools-compo/tools/print-size-calculator/PrintSizeCalculator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/print-size-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/print-size-calculator"> <ToolStructuredData toolPath="/tools/print-size-calculator" /><div>
      <ToolPageShell>
        <PrintSizeCalculator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
