import { withToolMetadata } from "@/lib/toolMetadata";
import BarcodeGenerator from "@/app/(main)/tools-compo/tools/BarcodeGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/barcode-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/barcode-generator"> <ToolStructuredData toolPath="/tools/barcode-generator" /><div>
      <BarcodeGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
