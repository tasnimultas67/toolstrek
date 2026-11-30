"use client";
import React, { useState, useMemo, useCallback } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import toolsData from "../../../lib/toolsData.json";
import ToolsCard from "./ToolsCard";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRecentTools } from "@/hooks/useRecentTools";
import { formatRelativeTime } from "@/lib/utils";
import SectionInfo from "./SectionInfo";

// Hero content per category
const CATEGORY_CONTENT = {
  all: {
    title: "Powerful simple *tools*.",
    description: "Everything you need to stay productive, all in one place.",
  },
  Calculator: {
    title: "Smart *Calculators*.",
    description:
      "Crunch numbers effortlessly — from BMI and EMI to savings and unit conversions.",
  },
  Math: {
    title: "Explore *Mathematics*.",
    description:
      "Discover number theory, sequences, numeral systems, and mathematical patterns through interactive tools.",
  },
  Design: {
    title: "Design *Tools*.",
    description:
      "Craft beautiful gradients, palettes, and visual assets with ease.",
  },
  Developer: {
    title: "Developer *Utilities*.",
    description:
      "Essential tools for coders — format, validate, encode, and debug faster.",
  },
  Education: {
    title: "Education *Tools*.",
    description:
      "Learn smarter with CGPA calculators, schedule makers, and more.",
  },
  Finance: {
    title: "Finance *Tools*.",
    description:
      "Plan budgets, split costs, and calculate finances with confidence.",
  },
  Fun: {
    title: "Fun & *Entertainment*.",
    description:
      "Explore playful tools — from zodiac signs to love compatibility tests.",
  },
  Health: {
    title: "Health & Wellness *Tools*.",
    description: "Track, calculate, and monitor your health metrics with ease.",
  },
  Image: {
    title: "Image *Tools*.",
    description:
      "Resize, convert, extract colors, and manipulate images in seconds.",
  },
  Media: {
    title: "Media *Tools*.",
    description:
      "Convert, compress, and manage audio and video files effortlessly.",
  },
  PDF: {
    title: "PDF *Tools*.",
    description:
      "Merge, split, compress, convert, and manage PDF files effortlessly.",
  },
  Productivity: {
    title: "Productivity *Tools*.",
    description:
      "Stay organized and efficient with tools that streamline your workflow.",
  },
  "QR Code": {
    title: "QR Code *Tools*.",
    description:
      "Generate and scan QR codes for links, Wi-Fi, and more instantly.",
  },
  Security: {
    title: "Security & *Privacy*.",
    description:
      "Test passwords, detect disposable emails, and keep your data safe.",
  },
  Text: {
    title: "Text & Writing *Tools*.",
    description:
      "Analyze, format, transform, and enhance your text with powerful utilities.",
  },
  Time: {
    title: "Time & Date *Tools*.",
    description:
      "Convert time zones, track days, and manage schedules effortlessly.",
  },
  "Time & Date": {
    title: "Time & Date *Tools*.",
    description:
      "Convert time zones, personalize dynamic greetings, and manage schedules effortlessly.",
  },
  Travel: {
    title: "Travel *Tools*.",
    description:
      "Plan trips, split budgets, and stay prepared wherever you go.",
  },
  Writing: {
    title: "Writing *Tools*.",
    description:
      "Polish your prose, generate dummy text, and enhance your writing.",
  },
};

// Helper: category name → URL slug
const toSlug = (cat) => cat.toLowerCase().replace(/\s+/g, "-");

// Helper: URL slug → category name (find from known categories)
const fromSlug = (slug, categories) =>
  categories.find((c) => toSlug(c) === slug) || "all";

const ParentTools = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { recentTools } = useRecentTools();

  const [searchTerm, setSearchTerm] = useState("");
  const ITEMS_PER_PAGE = 16;

  // Read page from URL query param (defaults to 1)
  const currentPage = Math.max(
    1,
    parseInt(searchParams.get("page") || "1", 10),
  );

  // Build a lookup map: tool.link -> lastUsedAt for O(1) access per card
  const recentToolsMap = useMemo(() => {
    const map = {};
    if (Array.isArray(recentTools)) {
      recentTools.forEach((t) => {
        if (t.link) map[t.link] = t.lastUsedAt;
      });
    }
    return map;
  }, [recentTools]);

  // Extract unique categories from tools data (supports array categories)
  const categories = useMemo(() => {
    const cats = new Set();
    toolsData.forEach((tool) => {
      const toolCats = Array.isArray(tool.categories)
        ? tool.categories
        : [tool.category || "General"];
      toolCats.forEach((c) => cats.add(c));
    });
    return ["all", ...Array.from(cats).sort()];
  }, []);

  // Derive selected category from URL query param
  const categorySlug = searchParams.get("category") || "all";
  const selectedCategory = useMemo(
    () => (categorySlug === "all" ? "all" : fromSlug(categorySlug, categories)),
    [categorySlug, categories],
  );

  // Helper: update URL query params without full navigation
  const pushParams = useCallback(
    (updates) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, val]) => {
        if (val === null || val === undefined) {
          params.delete(key);
        } else {
          params.set(key, String(val));
        }
      });
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  // Category button click → update URL, reset page to 1
  const handleCategoryChange = useCallback(
    (category) => {
      pushParams({
        category: category === "all" ? null : toSlug(category),
        page: null, // reset to page 1
      });
    },
    [pushParams],
  );

  // Filter tools based on search term and category
  const filteredTools = useMemo(() => {
    let filtered = [...toolsData];

    // Filter by category (supports array categories)
    if (selectedCategory !== "all") {
      filtered = filtered.filter((tool) => {
        const toolCats = Array.isArray(tool.categories)
          ? tool.categories
          : [tool.category || "General"];
        return toolCats.includes(selectedCategory);
      });
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (tool) =>
          tool.title.toLowerCase().includes(term) ||
          tool.description.toLowerCase().includes(term),
      );
    }

    return filtered;
  }, [searchTerm, selectedCategory]);

  const totalPages = Math.ceil(filteredTools.length / ITEMS_PER_PAGE);
  const activePage = Math.min(currentPage, totalPages || 1);

  const paginatedTools = useMemo(() => {
    const startIndex = (activePage - 1) * ITEMS_PER_PAGE;
    return filteredTools.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredTools, activePage]);

  const startIndex = (activePage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredTools.length);

  // Generate page numbers with ellipses for modern feel
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      const start = Math.max(2, activePage - 1);
      const end = Math.min(totalPages - 1, activePage + 1);
      if (start > 2) pages.push("...");
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  const handlePageChange = (page) => {
    pushParams({ page: page === 1 ? null : page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Get category counts (supports array categories)
  const getCategoryCount = (category) => {
    if (category === "all") return toolsData.length;
    return toolsData.filter((tool) => {
      const toolCats = Array.isArray(tool.categories)
        ? tool.categories
        : [tool.category || "General"];
      return toolCats.includes(category);
    }).length;
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    pushParams({ category: null, page: null });
  };

  return (
    <div
      className="relative isolate overflow-hidden pt-26 pb-10 px-2 text-gray-900 dark:text-white transition-colors duration-300"
      id="tools"
    >
      {/* ───────── Premium grid background ───────── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        {/* Grid lines (light + dark) */}
        <div
          className="absolute inset-0 opacity-100 dark:opacity-0
            bg-[linear-gradient(to_right,rgba(15,23,42,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.06)_1px,transparent_1px)]
            bg-[size:44px_44px]
            [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_55%,transparent_100%)]"
        />
        <div
          className="absolute inset-0 opacity-0 dark:opacity-100
            bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)]
            bg-[size:44px_44px]
            [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_55%,transparent_100%)]"
        />
        {/* Soft top glow */}
        <div className="absolute left-1/2 top-0 h-[360px] w-[720px] -translate-x-1/2 rounded-full bg-brandColor/10 dark:bg-brandColor/15 blur-[120px]" />
      </div>

      <div className="w-11/12 mx-auto relative">
        <div className="mb-8 md:mb-10">
          <SectionInfo
            subtitle={`${
              (CATEGORY_CONTENT[selectedCategory] || CATEGORY_CONTENT["all"])
                .title
            }`}
            description={`${
              (CATEGORY_CONTENT[selectedCategory] || CATEGORY_CONTENT["all"])
                .description
            }`}
          />
        </div>

        {/* Category Filters */}
        <div
          role="tablist"
          aria-label="Tool categories"
          className="flex flex-wrap justify-center w-fit gap-2.5 z-30 mb-8 lg:mb-9"
        >
          {categories.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                id={`category-btn-${toSlug(category)}`}
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleCategoryChange(category)}
                className={`group relative inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium cursor-pointer select-none
                  transition-all duration-300 ease-out
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brandColor/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-gray-950
                  active:scale-[0.97]
                  ${
                    isSelected
                      ? "bg-brandColor text-white border border-brandColor shadow-[0_8px_24px_-8px] shadow-brandColor/40 ring-1 ring-inset ring-white/25"
                      : "bg-white/70 dark:bg-white/[0.04] backdrop-blur-md text-gray-700 dark:text-gray-300 border border-gray-200/80 dark:border-white/10 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 hover:border-brandColor/40 hover:bg-white dark:hover:bg-white/[0.08] hover:text-gray-950 dark:hover:text-white hover:shadow-[0_8px_20px_-10px] hover:shadow-brandColor/40"
                  }`}
              >
                {/* Glossy top highlight for the active pill */}
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent"
                  />
                )}

                <span className="relative">
                  {category === "all" ? "All Tools" : category}
                </span>

                {/* Count badge */}
                <span
                  className={`relative inline-flex min-w-[22px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums transition-colors duration-300 ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400 group-hover:bg-brandColor/10 group-hover:text-brandColor"
                  }`}
                >
                  {getCategoryCount(category)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tools Grid */}
        {filteredTools.length > 0 ? (
          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {paginatedTools.map((tool, index) => (
                <ToolsCard
                  key={tool.id || index}
                  index={index}
                  {...tool}
                  lastUsed={formatRelativeTime(recentToolsMap[tool.link])}
                />
              ))}
            </div>
            {/* Results Count & Pagination */}
            <div className="flex flex-col items-center md:flex-row md:items-center md:justify-between gap-4 mt-2 border-t border-gray-100 dark:border-gray-950 pt-1">
              <div className="text-sm text-gray-500 dark:text-gray-400 order-2 md:order-1">
                Showing{" "}
                <span className="font-semibold text-gray-950 dark:text-white">
                  {filteredTools.length > 0 ? startIndex + 1 : 0}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-gray-950 dark:text-white">
                  {endIndex}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-gray-950 dark:text-white">
                  {filteredTools.length}
                </span>{" "}
                tools
                {(searchTerm || selectedCategory !== "all") && (
                  <button
                    onClick={handleClearFilters}
                    className="ml-3 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-1.5 order-1 md:order-2">
                  {/* Previous Button */}
                  <button
                    onClick={() =>
                      handlePageChange(Math.max(activePage - 1, 1))
                    }
                    disabled={activePage === 1}
                    className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/55 hover:border-brandColor/50 transition-all duration-200 disabled:opacity-40 disabled:hover:bg-white disabled:hover:border-gray-200 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                  {/* Page Numbers */}
                  {getPageNumbers().map((page, index) => {
                    if (page === "...") {
                      return (
                        <span
                          key={`ellipsis-${index}`}
                          className="w-9 h-9 flex items-center justify-center text-gray-400 dark:text-gray-500 font-medium"
                        >
                          ...
                        </span>
                      );
                    }

                    const isActive = page === activePage;
                    return (
                      <button
                        key={`page-${page}`}
                        onClick={() => handlePageChange(page)}
                        className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                          isActive
                            ? "bg-brandColor text-white shadow-sm ring-1 ring-brandColor/50"
                            : "border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/55 hover:border-brandColor/50"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}

                  {/* Next Button */}
                  <button
                    onClick={() =>
                      handlePageChange(Math.min(activePage + 1, totalPages))
                    }
                    disabled={activePage === totalPages}
                    className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/55 hover:border-brandColor/50 transition-all duration-200 disabled:opacity-40 disabled:hover:bg-white  disabled:hover:border-gray-200 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              No tools found
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentTools;
