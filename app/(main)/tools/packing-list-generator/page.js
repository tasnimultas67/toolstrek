import { withToolMetadata } from "@/lib/toolMetadata";
import PackingListGenerator from "@/app/(main)/tools-compo/tools/PackingListGenerator";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/packing-list-generator");

const page = () => {
  return <><ToolRouteExperienceServer toolPath="/tools/packing-list-generator"> <ToolStructuredData toolPath="/tools/packing-list-generator" /><PackingListGenerator /></ToolRouteExperienceServer></>;
};

export default page;
