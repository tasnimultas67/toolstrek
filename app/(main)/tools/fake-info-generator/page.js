import { withToolMetadata } from "@/lib/toolMetadata";
import FakeInfoGenerator from "@/app/(main)/tools-compo/tools/FakeInfoGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/fake-info-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/fake-info-generator"> <ToolStructuredData toolPath="/tools/fake-info-generator" /><div>
      {/* Fake user data generator */}
      <FakeInfoGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
