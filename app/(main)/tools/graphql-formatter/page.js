import { withToolMetadata } from "@/lib/toolMetadata";
import GraphQLFormatter from "@/app/(main)/tools-compo/tools/GraphQLFormatter";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/graphql-formatter");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/graphql-formatter"> <ToolStructuredData toolPath="/tools/graphql-formatter" /><div>
      <GraphQLFormatter />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
