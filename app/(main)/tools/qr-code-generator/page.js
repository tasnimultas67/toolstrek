import { withToolMetadata } from "@/lib/toolMetadata";
import QRCodeGenerator from "@/app/(main)/tools-compo/tools/QRCodeGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/qr-code-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/qr-code-generator"> <ToolStructuredData toolPath="/tools/qr-code-generator" /><div>
      {/* Add structured data for better SEO */}
      <QRCodeGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
