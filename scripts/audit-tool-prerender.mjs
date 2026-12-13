#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const tools = JSON.parse(fs.readFileSync("lib/toolsData.json", "utf8"));
const missingTitle = [];
const missingDescription = [];
const missingFaq = [];
const clientPages = [];
let faqPageCount = 0;

function decodeEntities(value) {
  return value
    .replace(/&nbsp;/giu, " ")
    .replace(/&amp;/giu, "&")
    .replace(/&lt;/giu, "<")
    .replace(/&gt;/giu, ">")
    .replace(/&quot;/giu, '"')
    .replace(/&#39;|&apos;/giu, "'")
    .replace(/&#(\d+);/gu, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/giu, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)));
}

function normalizeText(value) {
  return decodeEntities(value)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu, " ")
    .replace(/<[^>]+>/gu, " ")
    .replace(/\s+/gu, " ")
    .trim()
    .toLocaleLowerCase();
}

function flattenSchemas(value) {
  if (Array.isArray(value)) return value.flatMap(flattenSchemas);
  if (!value || typeof value !== "object") return [];
  if (Array.isArray(value["@graph"])) return value["@graph"].flatMap(flattenSchemas);
  return [value];
}

for (const tool of tools) {
  const slug = tool.link.split("/").filter(Boolean).at(-1);
  const htmlFile = path.join(".next/server/app/tools", `${slug}.html`);
  const pageFile = path.join("app/(main)/tools", slug, "page.js");
  const html = fs.readFileSync(htmlFile, "utf8");
  const source = fs.readFileSync(pageFile, "utf8");
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/iu)?.[1] ?? html;
  const bodyText = normalizeText(body);
  const headings = [...body.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/giu)]
    .map((match) => normalizeText(match[1]));

  if (!headings.includes(normalizeText(tool.title))) missingTitle.push(tool.link);
  if (!bodyText.includes(normalizeText(tool.description))) missingDescription.push(tool.link);
  if (/^\s*["']use client["']/u.test(source)) clientPages.push(tool.link);

  const faqSchemas = flattenSchemas(tool.structuredData).filter((schema) =>
    schema["@type"] === "FAQPage",
  );
  if (faqSchemas.length) {
    faqPageCount += 1;
    const questions = faqSchemas.flatMap((schema) =>
      Array.isArray(schema.mainEntity) ? schema.mainEntity : [],
    ).map((question) => normalizeText(question.name)).filter(Boolean);
    if (!questions.length || !questions.some((question) => bodyText.includes(question))) {
      missingFaq.push(tool.link);
    }
  }
}

console.log(`TOOL_PAGES=${tools.length}`);
console.log(`TITLE_MISSING=${missingTitle.length}${missingTitle.length ? ` ${missingTitle.join(",")}` : ""}`);
console.log(`DESCRIPTION_MISSING=${missingDescription.length}${missingDescription.length ? ` ${missingDescription.join(",")}` : ""}`);
console.log(`FAQ_SCHEMA_PAGES=${faqPageCount} FAQ_TEXT_MISSING=${missingFaq.length}${missingFaq.length ? ` ${missingFaq.join(",")}` : ""}`);
console.log(`CLIENT_PAGE_WRAPPERS=${clientPages.length}${clientPages.length ? ` ${clientPages.join(",")}` : ""}`);
if (missingTitle.length || missingDescription.length || clientPages.length) process.exitCode = 1;
