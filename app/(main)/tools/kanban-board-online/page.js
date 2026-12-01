import { withToolMetadata } from "@/lib/toolMetadata";
import KanbanBoardOnline from "@/app/(main)/tools-compo/tools/KanbanBoardOnline";

const CANONICAL = "https://toolstrek.vercel.app/tools/kanban-board-online";

export const metadata = withToolMetadata("/tools/kanban-board-online", {
  alternates: { canonical: CANONICAL },
  title: "Kanban Board Online — Free Private Kanban Planner | ToolsTrek",
  description:
    "Use a free online Kanban board with drag-and-drop cards, customizable columns, WIP limits, priorities, due dates, labels, and Markdown export. Your board saves in this browser.",
  keywords: [
    "kanban board online",
    "free kanban board",
    "online kanban planner",
    "kanban board tool",
    "kanban task board",
    "drag and drop kanban",
    "work in progress limits",
    "wip limit board",
    "kanban markdown export",
    "private kanban board",
    "project workflow board",
    "task board online",
    "kanban board with priorities",
    "browser based kanban",
  ],
  openGraph: {
    title: "Kanban Board Online — Free Private Kanban Planner | ToolsTrek",
    description:
      "Organize work with drag-and-drop Kanban cards, configurable columns and WIP limits. Save privately in your browser and export Markdown.",
    url: CANONICAL,
    siteName: "ToolsTrek",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kanban Board Online | ToolsTrek",
    description:
      "A free, private Kanban board with drag-and-drop cards, customizable workflows, WIP warnings, priorities, and Markdown export.",
  },
});

export default function KanbanBoardOnlinePage() {
  return <KanbanBoardOnline />;
}
