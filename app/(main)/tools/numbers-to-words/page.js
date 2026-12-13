import { withToolMetadata } from "@/lib/toolMetadata";
import NumbersToWords from "@/app/(main)/tools-compo/tools/NumbersToWords";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/numbers-to-words");

const Page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/numbers-to-words"> <ToolStructuredData toolPath="/tools/numbers-to-words" /><div className="">
      <NumbersToWords />
    </div></ToolRouteExperienceServer></>
  );
};

export default Page;
