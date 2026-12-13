import { withToolMetadata } from "@/lib/toolMetadata";
import CountdownTimer from "@/app/(main)/tools-compo/tools/CountdownTimer";
import { Suspense } from "react";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/days-until-calculator");

export default function DaysUntilCalculatorPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/days-until-calculator"> <ToolStructuredData toolPath="/tools/days-until-calculator" /><>
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <CountdownTimer defaultTab="days-until" />
      </Suspense>
    </></ToolRouteExperienceServer></>
  );
}
