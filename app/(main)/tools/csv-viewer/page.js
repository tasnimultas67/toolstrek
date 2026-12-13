import { withToolMetadata } from "@/lib/toolMetadata";
import CsvViewer from "./CsvViewer";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/csv-viewer");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/csv-viewer"> <ToolStructuredData toolPath="/tools/csv-viewer" /><div>
      <CsvViewer />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
