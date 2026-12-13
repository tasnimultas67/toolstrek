import { withToolMetadata } from "@/lib/toolMetadata";
import UuidUlidGenerator from "@/app/(main)/tools-compo/tools/uuid-ulid-generator/UuidUlidGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/uuid-ulid-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/uuid-ulid-generator"> <ToolStructuredData toolPath="/tools/uuid-ulid-generator" /><div>
      <UuidUlidGenerator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
