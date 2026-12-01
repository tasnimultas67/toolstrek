import RelatedTools from "@/components/RelatedTools";
import ToolRouteExperience from "./ToolRouteExperience";

export default function ToolsLayout({ children }) {
  return (
    <div className="tools-route-context">
      <ToolRouteExperience>{children}</ToolRouteExperience>
      <RelatedTools />
    </div>
  );
}
