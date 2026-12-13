import { withToolMetadata } from "@/lib/toolMetadata";
import { TodoTool } from "@/app/(main)/tools-compo/TodoTool";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/todo-tool");

export default function Page() {
  return <><ToolRouteExperienceServer toolPath="/tools/todo-tool"> <ToolStructuredData toolPath="/tools/todo-tool" /><TodoTool /></ToolRouteExperienceServer></>;
}
