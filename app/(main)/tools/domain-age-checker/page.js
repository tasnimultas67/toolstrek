import { withToolMetadata } from "@/lib/toolMetadata";
import DomainAgeChecker from "@/app/(main)/tools-compo/tools/DomainAgeChecker";
import ToolStructuredData from "@/app/(main)/tools-compo/ToolStructuredData";
import ToolRouteExperienceServer from "@/app/(main)/tools/ToolRouteExperienceServer";

export const metadata = withToolMetadata("/tools/domain-age-checker");

const page = () => {
  return (
    <><ToolRouteExperienceServer toolPath="/tools/domain-age-checker"> <ToolStructuredData toolPath="/tools/domain-age-checker" /><div>
      {/* Structured data for SEO */}
      <DomainAgeChecker />
    </div></ToolRouteExperienceServer></>
  );
};

export default page;
