import { withToolMetadata } from "@/lib/toolMetadata";
import WifiQRGen from "@/app/(main)/tools-compo/WifiQRGen";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/wifi-qr");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/wifi-qr"> <ToolStructuredData toolPath="/tools/wifi-qr" /><div className="w-full mx-auto">
      <WifiQRGen></WifiQRGen>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
