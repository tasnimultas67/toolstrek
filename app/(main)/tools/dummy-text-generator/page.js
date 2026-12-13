import { withToolMetadata } from "@/lib/toolMetadata";
import DummyTextGenerator from "@/app/(main)/tools-compo/tools/DummyTextGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/dummy-text-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/dummy-text-generator"> <ToolStructuredData toolPath="/tools/dummy-text-generator" /><div>
      <DummyTextGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
