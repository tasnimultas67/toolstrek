import { withToolMetadata } from "@/lib/toolMetadata";
import EmailSignatureEditor from "@/app/(main)/tools-compo/tools/EmailSignatureEditor";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/email-signature-editor");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/email-signature-editor"> <ToolStructuredData toolPath="/tools/email-signature-editor" /><div>
      {/* Structured data for SEO */}
      <EmailSignatureEditor />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
