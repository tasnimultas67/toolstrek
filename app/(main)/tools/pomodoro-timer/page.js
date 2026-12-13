import { withToolMetadata } from "@/lib/toolMetadata";
import PomodoroTimer from "@/app/(main)/tools-compo/tools/PomodoroTimer";
import { Suspense } from "react";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/pomodoro-timer");

export default function PomodoroTimerPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/pomodoro-timer"> <ToolStructuredData toolPath="/tools/pomodoro-timer" /><>
      {/* Structured data for SEO */}
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-8 h-8 border-3 border-rose-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <PomodoroTimer />
      </Suspense>
    </></ToolRouteExperienceServer></>
  );
}
