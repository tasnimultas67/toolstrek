import { withToolMetadata } from "@/lib/toolMetadata";
import InvoiceGenerator from "@/app/(main)/tools-compo/tools/invoice-generator/InvoiceGenerator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/invoice-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/invoice-generator"> <ToolStructuredData toolPath="/tools/invoice-generator" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <InvoiceGenerator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
