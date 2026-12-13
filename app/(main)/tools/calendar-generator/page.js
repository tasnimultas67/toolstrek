import { withToolMetadata } from "@/lib/toolMetadata";
import CalendarGenerator from "@/app/(main)/tools-compo/tools/CalendarGenerator";
import { Suspense } from "react";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/calendar-generator");

export default function CalendarGeneratorPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/calendar-generator"> <ToolStructuredData toolPath="/tools/calendar-generator" /><Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CalendarGenerator />
    </Suspense></ToolRouteExperienceServer></>
  );
}
