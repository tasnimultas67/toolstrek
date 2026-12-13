import { withToolMetadata } from "@/lib/toolMetadata";
import NATOPhoneticConverter from "@/app/(main)/tools-compo/tools/NATOPhoneticConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/nato-phonetic-converter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/nato-phonetic-converter"> <ToolStructuredData toolPath="/tools/nato-phonetic-converter" /><div>
      <NATOPhoneticConverter />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
