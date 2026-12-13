import { withToolMetadata } from "@/lib/toolMetadata";
import RomanNumeralConverter from "@/app/(main)/tools-compo/tools/RomanNumeralConverter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/roman-numeral-converter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/roman-numeral-converter"> <ToolStructuredData toolPath="/tools/roman-numeral-converter" /><div>
      <RomanNumeralConverter />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
