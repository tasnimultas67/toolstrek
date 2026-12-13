import { withToolMetadata } from "@/lib/toolMetadata";
import EmailToPDF from "../../tools-compo/tools/EmailToPDF";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/email-to-pdf");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/email-to-pdf"> <ToolStructuredData toolPath="/tools/email-to-pdf" /><div>
      <EmailToPDF />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
