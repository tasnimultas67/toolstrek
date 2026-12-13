import { withToolMetadata } from "@/lib/toolMetadata";
import UrlEncoderDecoder from "@/app/(main)/tools-compo/tools/url-encoder-decoder/UrlEncoderDecoder";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/url-encoder-decoder");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/url-encoder-decoder"> <ToolStructuredData toolPath="/tools/url-encoder-decoder" /><div>
      <ToolPageShell widthClassName="max-w-none">
        <UrlEncoderDecoder />
      </ToolPageShell>
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
