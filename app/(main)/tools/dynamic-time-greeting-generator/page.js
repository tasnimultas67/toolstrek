import { withToolMetadata } from "@/lib/toolMetadata";
import DynamicTimeGreetingGenerator from "@/app/(main)/tools-compo/tools/DynamicTimeGreetingGenerator";
import { Suspense } from "react";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/dynamic-time-greeting-generator");

export default function DynamicTimeGreetingGeneratorPage() {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/dynamic-time-greeting-generator"> <ToolStructuredData toolPath="/tools/dynamic-time-greeting-generator" /><>
      {/* Structured data for SEO */}
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <DynamicTimeGreetingGenerator />
      </Suspense>
    </></ToolRouteExperienceServer></>
  );
}
