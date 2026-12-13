import { withToolMetadata } from "@/lib/toolMetadata";
import FlightDurationCalculator from "@/app/(main)/tools-compo/tools/flight-duration-calculator/FlightDurationCalculator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/flight-duration-calculator");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/flight-duration-calculator"> <ToolStructuredData toolPath="/tools/flight-duration-calculator" /><div>
      <FlightDurationCalculator />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
