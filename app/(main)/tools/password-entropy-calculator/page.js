import { withToolMetadata } from "@/lib/toolMetadata";
import PasswordEntropyCalculator from "@/app/(main)/tools-compo/tools/password-entropy-calculator/PasswordEntropyCalculator";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/password-entropy-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/password-entropy-calculator"> <ToolStructuredData toolPath="/tools/password-entropy-calculator" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <PasswordEntropyCalculator />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
