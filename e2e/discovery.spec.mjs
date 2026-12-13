import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

const tools = JSON.parse(
  readFileSync(new URL("../lib/toolsData.json", import.meta.url), "utf8"),
);
const siteUrl = "https://toolstrek.vercel.app";

test("sitemap, robots.txt, and llms.txt stay aligned with the tool registry", async ({
  request,
}) => {
  const [sitemapResponse, robotsResponse, llmsResponse] = await Promise.all([
    request.get("/sitemap.xml"),
    request.get("/robots.txt"),
    request.get("/llms.txt"),
  ]);

  expect(sitemapResponse.ok()).toBeTruthy();
  expect(robotsResponse.ok()).toBeTruthy();
  expect(llmsResponse.ok()).toBeTruthy();
  expect(robotsResponse.headers()["content-type"]).toContain("text/plain");
  expect(llmsResponse.headers()["content-type"]).toContain("text/plain");

  const sitemap = await sitemapResponse.text();
  const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  const locationSet = new Set(locations);
  expect(locationSet.size).toBe(locations.length);
  expect(sitemap).toContain("<lastmod>2026-12-13</lastmod>");
  for (const tool of tools) {
    expect(locationSet.has(`${siteUrl}${tool.link}`), tool.link).toBeTruthy();
  }
  expect(sitemap).not.toContain("/favorites");
  expect(sitemap).not.toContain("/recent");

  const robots = await robotsResponse.text();
  expect(robots).toContain("OAI-SearchBot");
  expect(robots).toContain("GPTBot");
  expect(robots).toContain("Disallow: /");
  expect(robots).toContain("/sitemap.xml");

  const llms = await llmsResponse.text();
  expect(llms).toContain(`# ToolsTrek`);
  expect(llms).toContain(`collection of ${tools.length} browser-first utilities`);
  for (const tool of tools) {
    expect(llms).toContain(`${siteUrl}${tool.link}`);
  }

  const socialCardPage = await request.get("/tools/bmi-calculator");
  expect(socialCardPage.ok()).toBeTruthy();
  const socialCardHtml = await socialCardPage.text();
  expect(socialCardHtml).toContain(`${siteUrl}/brand/toolstrek-social-card.png`);
  expect(socialCardHtml).not.toContain(`${siteUrl}/og/bmi-calculator.jpg`);

  const faqPage = await request.get("/tools/pie-chart-generator");
  expect(faqPage.ok()).toBeTruthy();
  const faqHtml = await faqPage.text();
  const jsonLdScripts = [...faqHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const toolSchemas = jsonLdScripts
    .map((match) => JSON.parse(match[1]))
    .find((schema) => Array.isArray(schema["@graph"]));
  expect(toolSchemas).toBeTruthy();
  const graph = toolSchemas["@graph"];
  const schemaTypes = graph.flatMap((node) => Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]);
  expect(schemaTypes).toContain("SoftwareApplication");
  expect(schemaTypes).toContain("FAQPage");
  expect(schemaTypes).toContain("BreadcrumbList");

  const invalidDomain = await request.post("/api/dns-lookup", {
    data: { domain: "127.0.0.1" },
  });
  expect(invalidDomain.status()).toBe(400);
  expect((await invalidDomain.json()).error).toMatch(/valid public domain/i);

  const invalidSelector = await request.post("/api/dns-lookup", {
    data: { domain: "example.com", selector: "bad.selector" },
  });
  expect(invalidSelector.status()).toBe(400);
  expect((await invalidSelector.json()).error).toMatch(/DKIM selector/i);
});
