import { withToolMetadata } from "@/lib/toolMetadata";
import ShoeClothingSizeConverter from "@/app/(main)/tools-compo/tools/shoe-clothing-size-converter/ShoeClothingSizeConverter";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/shoe-clothing-size-converter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/shoe-clothing-size-converter"> <ToolStructuredData toolPath="/tools/shoe-clothing-size-converter" /><div>
      <ToolPageShell>
        <ShoeClothingSizeConverter />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
