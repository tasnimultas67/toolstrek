import { Suspense } from "react";
import RelatedTools from "@/components/RelatedTools";

export default function ToolsLayout({ children }) {
  return (
    <div className="tools-route-context">
      {children}
      <Suspense fallback={null}>
        <RelatedTools />
      </Suspense>
    </div>
  );
}
