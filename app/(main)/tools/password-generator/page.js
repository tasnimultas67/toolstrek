import { withToolMetadata } from "@/lib/toolMetadata";
import PasswordFunc from "./PasswordFunc";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/password-generator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/password-generator"> <ToolStructuredData toolPath="/tools/password-generator" /><div>
      <PasswordFunc></PasswordFunc>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
