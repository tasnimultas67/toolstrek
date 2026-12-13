import { withToolMetadata } from "@/lib/toolMetadata";
import KanbanBoardOnline from "@/app/(main)/tools-compo/tools/KanbanBoardOnline";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/kanban-board-online");

export default function KanbanBoardOnlinePage() {
  return <><ToolRouteExperienceServer toolPath="/tools/kanban-board-online"> <ToolStructuredData toolPath="/tools/kanban-board-online" /><KanbanBoardOnline /></ToolRouteExperienceServer></>;
}
