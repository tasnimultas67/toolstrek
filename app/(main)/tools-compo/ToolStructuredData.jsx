import tools from "@/lib/toolsData.json";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";
import ToolStructuredDataMarkup from "./ToolStructuredDataMarkup";

const toolsByPath = new Map(tools.map((tool) => [tool.link, tool]));

function flattenSchemas(value) {
  if (Array.isArray(value)) return value.flatMap(flattenSchemas);
  if (!value || typeof value !== "object") return [];
  if (Array.isArray(value["@graph"])) return value["@graph"].flatMap(flattenSchemas);
  return [value];
}

function schemaType(schema) {
  const type = schema?.["@type"];
  return Array.isArray(type) ? type : [type];
}

function withoutContext(schema) {
  const node = { ...schema };
  delete node["@context"];
  return node;
}

function buildToolStructuredData(toolPath) {
  const tool = toolsByPath.get(toolPath);
  if (!tool) return null;

  const canonical = new URL(toolPath, SITE_URL).toString();
  const metadata = tool.seoMetadata ?? {};
  const sourceSchemas = (tool.structuredData ?? []).flatMap(flattenSchemas);
  const applicationSchemas = sourceSchemas.filter((schema) =>
    schemaType(schema).some((type) => type === "WebApplication" || type === "SoftwareApplication"),
  );
  const primaryApplication = applicationSchemas[0] ?? {};
  const applicationDetails = Object.assign({}, ...applicationSchemas.slice(1).reverse(), primaryApplication);
  const application = {
    ...withoutContext(applicationDetails),
    "@type": "SoftwareApplication",
    "@id": `${canonical}#software`,
    name: primaryApplication.name || tool.title,
    description: primaryApplication.description || metadata.description || tool.description,
    url: canonical,
    operatingSystem: primaryApplication.operatingSystem || "Any",
    applicationCategory: primaryApplication.applicationCategory || "UtilitiesApplication",
    offers: primaryApplication.offers || { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: primaryApplication.creator || { "@type": "Organization", name: SITE_NAME },
  };
  const additionalSchemas = sourceSchemas
    .filter((schema) => !schemaType(schema).some((type) =>
      type === "WebApplication" || type === "SoftwareApplication" || type === "BreadcrumbList",
    ))
    .map(withoutContext);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      application,
      ...additionalSchemas,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/tools` },
          { "@type": "ListItem", position: 3, name: tool.title, item: canonical },
        ],
      },
    ],
  };
  return structuredData;
}

export function getToolStructuredDataJson(toolPath) {
  const structuredData = buildToolStructuredData(toolPath);
  return structuredData ? JSON.stringify(structuredData).replace(/</g, "\\u003c") : "{}";
}

export default function ToolStructuredData({ toolPath }) {
  const json = getToolStructuredDataJson(toolPath);
  if (json === "{}") return null;
  return <ToolStructuredDataMarkup json={json} />;
}
