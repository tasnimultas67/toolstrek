import { withToolMetadata } from "@/lib/toolMetadata";
import PDFUnlocker from "@/app/(main)/tools-compo/tools/PDFUnlocker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/pdf-unlocker");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/pdf-unlocker"> <ToolStructuredData toolPath="/tools/pdf-unlocker" /><div>
      <PDFUnlocker />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
