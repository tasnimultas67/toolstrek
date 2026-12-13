import { withToolMetadata } from "@/lib/toolMetadata";
import CountryVisitedMap from "@/app/(main)/tools-compo/tools/CountryVisitedMap";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/country-visited-map");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/country-visited-map"> <ToolStructuredData toolPath="/tools/country-visited-map" /><div>
      {/* Structured data for the tool */}
      <CountryVisitedMap />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
