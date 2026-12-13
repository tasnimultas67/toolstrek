import { withToolMetadata } from "@/lib/toolMetadata";
import BinaryDecoder from "@/app/(main)/tools-compo/tools/BinaryDecoder";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/binary-decoder");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/binary-decoder"> <ToolStructuredData toolPath="/tools/binary-decoder" /><div>
      <BinaryDecoder />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
