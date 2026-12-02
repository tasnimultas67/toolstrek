"use client";

import React, { useMemo } from "react";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import toolsData from "@/lib/toolsData.json";
import ToolsCard from "@/app/(main)/tools-compo/ToolsCard";
import { useRecentTools } from "@/hooks/useRecentTools";
import { formatRelativeTime } from "@/lib/utils";

const STOP_WORDS = new Set([
  "and",
  "for",
  "from",
  "online",
  "tool",
  "tools",
  "free",
  "with",
  "your",
  "the",
  "into",
  "make",
  "create",
  "generator",
  "calculator",
  "editor",
  "maker",
]);

function normalizePath(path) {
  return typeof path === "string"
    ? path.split(/[?#]/, 1)[0].replace(/\/+$/, "")
    : "";
}

function getCategories(tool) {
  const categories = Array.isArray(tool.categories)
    ? tool.categories
    : [tool.category].filter(Boolean);
  return [
    ...new Set(
      categories.filter(
        (category) => typeof category === "string" && category.trim(),
      ),
    ),
  ];
}

function normalizePhrase(value) {
  return String(value || "")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function getPhrases(tool) {
  return [
    ...new Set(
      [tool.title, ...(Array.isArray(tool.keywords) ? tool.keywords : [])]
        .map(normalizePhrase)
        .filter((phrase) => phrase.split(" ").length > 1),
    ),
  ];
}

function getMeaningfulTokens(phrases) {
  return new Set(
    phrases
      .flatMap((phrase) => phrase.split(" "))
      .filter((word) => word.length > 1 && !STOP_WORDS.has(word)),
  );
}

function getRelevance(currentTool, candidate) {
  const currentCategories = getCategories(currentTool);
  const candidateCategories = getCategories(candidate);
  const sharedCategories = candidateCategories.filter((category) =>
    currentCategories.includes(category),
  );
  const currentPhrases = getPhrases(currentTool);
  const candidatePhrases = getPhrases(candidate);
  const phraseMatches = currentPhrases.filter((currentPhrase) =>
    candidatePhrases.some(
      (candidatePhrase) =>
        currentPhrase === candidatePhrase ||
        currentPhrase.startsWith(`${candidatePhrase} `) ||
        candidatePhrase.startsWith(`${currentPhrase} `),
    ),
  ).length;
  const currentTokens = getMeaningfulTokens(currentPhrases);
  const candidateTokens = getMeaningfulTokens(candidatePhrases);
  const tokenMatches = [...currentTokens].filter((word) =>
    candidateTokens.has(word),
  ).length;

  return {
    sharedCategories,
    categoryMatches: sharedCategories.length,
    phraseMatches,
    tokenMatches,
    score: sharedCategories.length * 30 + phraseMatches * 12 + tokenMatches * 2,
  };
}

function getRelatedTools(currentTool) {
  return toolsData
    .filter(
      (tool) => normalizePath(tool.link) !== normalizePath(currentTool.link),
    )
    .map((tool, catalogIndex) => ({
      tool,
      catalogIndex,
      relevance: getRelevance(currentTool, tool),
    }))
    .filter(
      ({ relevance }) =>
        relevance.categoryMatches > 0 ||
        relevance.phraseMatches > 0 ||
        relevance.tokenMatches >= 2,
    )
    .sort(
      (left, right) =>
        right.relevance.score - left.relevance.score ||
        left.catalogIndex - right.catalogIndex,
    )
    .slice(0, 4);
}

export default function RelatedTools() {
  const pathname = usePathname();
  const { recentTools } = useRecentTools();
  const recentToolsMap = useMemo(() => {
    const map = {};
    if (Array.isArray(recentTools)) {
      recentTools.forEach((tool) => {
        if (tool.link) map[tool.link] = tool.lastUsedAt;
      });
    }
    return map;
  }, [recentTools]);

  const cleanPathname = normalizePath(pathname);

  if (!cleanPathname.startsWith("/tools/") || cleanPathname === "/tools")
    return null;

  const currentTool = toolsData.find(
    (tool) => normalizePath(tool.link) === cleanPathname,
  );
  if (!currentTool) return null;

  const relatedTools = getRelatedTools(currentTool);
  if (relatedTools.length === 0) return null;

  const currentCategories = getCategories(currentTool);
  const finalRelated = relatedTools.slice(0, 4).map(({ tool }) => tool);

  return (
    <section className="border-t border-gray-200 bg-gray-50/20 py-16 dark:border-gray-800 dark:bg-gray-900/10">
      <div className="mx-auto w-[95%]">
        <div className="mb-10 flex flex-col items-start">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-brandColor/10 px-3 py-1.5 text-xs font-semibold tracking-wider text-brandColor dark:bg-brandColor/20">
            <Sparkles className="h-3.5 w-3.5 text-brandColor dark:text-brandColor/90" />
            <span className="text-brandColor dark:text-brandColor/90">
              Discover More
            </span>
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Related Tools
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Explore other utilities in the{" "}
            <span className="font-semibold text-brandColor">
              {currentCategories.join(" / ")}
            </span>{" "}
            category to boost your productivity.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {finalRelated.map((tool, index) => (
            <ToolsCard
              key={tool.link}
              index={index}
              {...tool}
              lastUsed={formatRelativeTime(recentToolsMap[tool.link])}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
