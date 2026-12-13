import { withToolMetadata } from "@/lib/toolMetadata";
import BackgroundRemover from "@/app/(main)/tools-compo/tools/BackgroundRemover";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/background-remover");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/background-remover"> <ToolStructuredData toolPath="/tools/background-remover" /><div>
      <BackgroundRemover />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
