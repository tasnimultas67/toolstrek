import { withToolMetadata } from "@/lib/toolMetadata";
import CssUnitConverter from "@/app/(main)/tools-compo/tools/CssUnitConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/css-unit-converter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/css-unit-converter"> <ToolStructuredData toolPath="/tools/css-unit-converter" /><div>
      <CssUnitConverter />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
