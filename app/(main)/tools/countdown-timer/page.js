import { withToolMetadata } from "@/lib/toolMetadata";
import CountdownTimer from "@/app/(main)/tools-compo/tools/CountdownTimer";
import { Suspense } from "react";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/countdown-timer");

export default function CountdownTimerPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/countdown-timer"> <ToolStructuredData toolPath="/tools/countdown-timer" /><>
      {/* Structured data for SEO */}
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <CountdownTimer defaultTab="countdown" />
      </Suspense>
    </></ToolRouteExperienceServer></>
  );
}
