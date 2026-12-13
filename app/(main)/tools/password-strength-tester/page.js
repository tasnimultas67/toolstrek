import { withToolMetadata } from "@/lib/toolMetadata";
import PasswordStrengthTester from "./PasswordStrengthTester";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/password-strength-tester");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/password-strength-tester"> <ToolStructuredData toolPath="/tools/password-strength-tester" /><div>
      <PasswordStrengthTester />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
