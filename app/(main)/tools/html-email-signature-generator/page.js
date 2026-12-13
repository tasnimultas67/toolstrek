import { withToolMetadata } from "@/lib/toolMetadata";
import HtmlEmailSignatureGenerator from "@/app/(main)/tools-compo/tools/html-email-signature-generator/HtmlEmailSignatureGenerator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/html-email-signature-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/html-email-signature-generator"> <ToolStructuredData toolPath="/tools/html-email-signature-generator" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <HtmlEmailSignatureGenerator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
