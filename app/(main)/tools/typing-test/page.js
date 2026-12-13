import { withToolMetadata } from "@/lib/toolMetadata";
import TypingTest from "@/app/(main)/tools-compo/tools/TypingTest";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/typing-test");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/typing-test"> <ToolStructuredData toolPath="/tools/typing-test" /><div>
      {/* Structured data for SEO */}
      <TypingTest />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
