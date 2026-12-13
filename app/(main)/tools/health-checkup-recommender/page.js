import { withToolMetadata } from "@/lib/toolMetadata";
import HealthCheckupRecommender from "@/app/(main)/tools-compo/tools/HealthCheckupRecommender";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/health-checkup-recommender");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/health-checkup-recommender"> <ToolStructuredData toolPath="/tools/health-checkup-recommender" /><HealthCheckupRecommender /></ToolRouteExperienceServer></>;
};

export default page;
