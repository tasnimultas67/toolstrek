import { withToolMetadata } from "@/lib/toolMetadata";
import RegexTester from "@/app/(main)/tools-compo/tools/RegexTester";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/regex-tester");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/regex-tester"> <ToolStructuredData toolPath="/tools/regex-tester" /><div>
      <RegexTester />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
