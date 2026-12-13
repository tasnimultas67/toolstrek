import { withToolMetadata } from "@/lib/toolMetadata";
import QRScanner from "@/app/(main)/tools-compo/QRScanner";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";
export const metadata = withToolMetadata("/tools/qr-scanner");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/qr-scanner"> <ToolStructuredData toolPath="/tools/qr-scanner" /><div>
      <QRScanner />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
