import { withToolMetadata } from "@/lib/toolMetadata";
// app/(main)/tools/task-prioritizer/page.js
import TaskPrioritizer from "@/app/(main)/tools-compo/tools/TaskPrioritizer";
import { Suspense } from "react";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/task-prioritizer");

export default function TaskPrioritizerPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/task-prioritizer"> <ToolStructuredData toolPath="/tools/task-prioritizer" /><>
      {/* Structured data for SEO */}

<Suspense
        fallback={
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <TaskPrioritizer />
      </Suspense>
    </></ToolRouteExperienceServer></>
  );
}
