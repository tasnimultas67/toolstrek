import { withToolMetadata } from "@/lib/toolMetadata";
import MarkdownPreviewer from "@/app/(main)/tools-compo/tools/MarkdownPreviewer";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

// ToolsTrek SEO Metadata
export const metadata = withToolMetadata("/tools/markdown-previewer");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/markdown-previewer"> <ToolStructuredData toolPath="/tools/markdown-previewer" /><main>
      <MarkdownPreviewer />
    </main></ToolRouteExperienceServer></>
  );
};

export default page;
