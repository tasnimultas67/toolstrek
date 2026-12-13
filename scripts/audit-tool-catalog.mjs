import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const tools = JSON.parse(readFileSync(join(root, "lib/toolsData.json"), "utf8"));
const siteConfig = readFileSync(join(root, "lib/siteConfig.js"), "utf8");
const siteUrl = siteConfig.match(/SITE_URL\s*=\s*["']([^"']+)["']/)?.[1];
const sharedSchema = join(root, "app/(main)/tools-compo/ToolStructuredData.jsx");
const errors = [];
const seen = new Set();
const datePattern = /^\d{4}-\d{2}-\d{2}$/u;

function isValidDate(value) {
  if (typeof value !== "string" || !datePattern.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

if (!siteUrl) errors.push("lib/siteConfig.js must export a literal SITE_URL.");
if (!existsSync(sharedSchema)) errors.push("Shared tool structured data component is missing.");

for (const [index, tool] of tools.entries()) {
  const label = `toolsData.json item ${index + 1}`;
  if (!tool.title || !tool.description) errors.push(`${label} is missing a title or description.`);
  if (!/^\/tools\/[a-z0-9-]+$/u.test(tool.link ?? "")) {
    errors.push(`${label} has an invalid tool path: ${tool.link}`);
    continue;
  }
  if (seen.has(tool.link)) errors.push(`Duplicate tool path: ${tool.link}`);
  seen.add(tool.link);

  if (!tool.seoMetadata || typeof tool.seoMetadata !== "object" || Array.isArray(tool.seoMetadata)) {
    errors.push(`${tool.link} is missing registry-driven seoMetadata.`);
  } else {
    for (const field of ["title", "description"]) {
      const value = tool.seoMetadata[field];
      if (value !== undefined && typeof value !== "string" && (typeof value !== "object" || value === null)) {
        errors.push(`${tool.link} seoMetadata.${field} has an unsupported value.`);
      }
    }
    const expectedUrl = siteUrl ? new URL(tool.link, siteUrl).toString() : null;
    const canonical = tool.seoMetadata.alternates?.canonical;
    if (!canonical) errors.push(`${tool.link} has no registry canonical URL.`);
    else {
      try {
        if (new URL(canonical, siteUrl).toString() !== expectedUrl) {
          errors.push(`${tool.link} canonical points to ${canonical}.`);
        }
      } catch {
        errors.push(`${tool.link} has an invalid canonical URL: ${canonical}.`);
      }
    }
  }

  if (!isValidDate(tool.updatedAt)) errors.push(`${tool.link} has an invalid or missing updatedAt date.`);
  if (!Array.isArray(tool.structuredData)) errors.push(`${tool.link} structuredData must be an array.`);

  const slug = tool.link.slice("/tools/".length);
  const pagePath = join(root, "app/(main)/tools", slug, "page.js");
  if (!existsSync(pagePath)) {
    errors.push(`${tool.link} is registered but has no page.js route.`);
    continue;
  }

  const source = readFileSync(pagePath, "utf8");
  if (!source.includes(`withToolMetadata("${tool.link}")`)) {
    errors.push(`${tool.link} page does not use its registry-driven metadata wrapper.`);
  }
  if (!source.includes("ToolStructuredData") || !source.includes(`toolPath="${tool.link}"`)) {
    errors.push(`${tool.link} page does not use the shared structured data renderer.`);
  }
  if (/application\/ld\+json/u.test(source)) errors.push(`${tool.link} still has page-local JSON-LD.`);

  const metadataText = JSON.stringify(tool.seoMetadata ?? {});
  if (new RegExp(`/og/${slug}\\.jpg`, "i").test(metadataText)) {
    errors.push(`${tool.link} still references its missing /og/${slug}.jpg image.`);
  }
}

if (errors.length) {
  console.error(`Catalog audit failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Catalog audit passed: ${tools.length} unique routes have registry metadata, valid update dates, shared structured data, and self-referencing canonicals.`);
}
