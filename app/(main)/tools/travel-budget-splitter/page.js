import { withToolMetadata } from "@/lib/toolMetadata";
import TravelBudgetSplitter from "@/app/(main)/tools-compo/tools/TravelBudgetSplitter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/travel-budget-splitter");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/travel-budget-splitter"> <ToolStructuredData toolPath="/tools/travel-budget-splitter" /><TravelBudgetSplitter /></ToolRouteExperienceServer></>;
};

export default page;
