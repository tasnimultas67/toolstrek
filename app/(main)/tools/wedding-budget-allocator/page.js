import { withToolMetadata } from "@/lib/toolMetadata";
import WeddingBudgetAllocator from "@/app/(main)/tools-compo/tools/wedding-budget-allocator/WeddingBudgetAllocator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/wedding-budget-allocator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/wedding-budget-allocator"> <ToolStructuredData toolPath="/tools/wedding-budget-allocator" /><WeddingBudgetAllocator /></ToolRouteExperienceServer></>;
};

export default page;
