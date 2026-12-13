import tools from "@/lib/toolsData.json";
import { Sparkles } from "lucide-react";
import ToolExperienceContextProvider from "./ToolExperienceContextProvider";
import ToolRouteExperience from "./ToolRouteExperience";

const toolsByPath = new Map(tools.map((tool) => [tool.link, tool]));

export default function ToolRouteExperienceServer({ toolPath, children }) {
  const source = toolsByPath.get(toolPath);
  if (!source) return children;

  // Preserve the original favorite record shape without sending registry SEO
  // metadata and structured data through the client component boundary.
  const tool = {
    title: source.title,
    link: source.link,
    description: source.description,
    icon: source.icon,
    keywords: source.keywords,
    categories: source.categories,
  };

  return (
    <main className="tool-route-experience">
      <div className="tool-route-frame">
        <ToolRouteExperience tool={tool} />
        <header className="tool-route-hero mb-6">
          <span
            className="tool-route-hero-glow tool-route-hero-glow--top"
            aria-hidden="true"
          />
          <span
            className="tool-route-hero-glow tool-route-hero-glow--bottom"
            aria-hidden="true"
          />
          <div className="tool-route-hero-content">
            <div className="tool-route-hero-copy w-full">
              <h1 className="tool-route-title">{tool.title}</h1>
              <p className="tool-route-description">{tool.description}</p>
            </div>
            <div className="tool-route-hero-icon" aria-hidden="true">
              <Sparkles className="h-8 w-8" />
            </div>
          </div>
        </header>
        <div className="tool-route-inner">
          <ToolExperienceContextProvider toolSlug={tool.link.split("/").pop()}>
            {children}
          </ToolExperienceContextProvider>
        </div>
      </div>
    </main>
  );
}
