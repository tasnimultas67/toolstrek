import { withToolMetadata } from "@/lib/toolMetadata";
import PDFPageRotator from "@/app/(main)/tools-compo/tools/pdf-page-rotator/PDFPageRotator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/pdf-page-rotator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/pdf-page-rotator"> <ToolStructuredData toolPath="/tools/pdf-page-rotator" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <PDFPageRotator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
