import { withToolMetadata } from "@/lib/toolMetadata";
import ColorContrastChecker from "@/app/(main)/tools-compo/tools/color-contrast-checker/ColorContrastChecker";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/color-contrast-checker");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/color-contrast-checker"> <ToolStructuredData toolPath="/tools/color-contrast-checker" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <ColorContrastChecker />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
