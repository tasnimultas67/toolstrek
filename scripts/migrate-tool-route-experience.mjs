#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";

const traverse = traverseModule.default ?? traverseModule;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tools = JSON.parse(fs.readFileSync(path.join(root, "lib/toolsData.json"), "utf8"));
const pagesRoot = path.join(root, "app/(main)/tools");
const writeMode = process.argv.includes("--write");
const helpMode = process.argv.includes("--help") || process.argv.includes("-h");
const importPath = "@/app/(main)/tools/ToolRouteExperienceServer";

if (helpMode) {
  console.log("Usage: node scripts/migrate-tool-route-experience.mjs [--dry-run | --write]");
  console.log("Dry-run is the default. --write wraps each static tool page with its server-resolved tool chrome.");
  process.exit(0);
}

function transformPage(tool) {
  const slug = tool.link.slice("/tools/".length);
  const file = path.join(pagesRoot, slug, "page.js");
  if (!fs.existsSync(file)) return { file, issue: "page.js is missing" };
  const source = fs.readFileSync(file, "utf8");
  const ast = parse(source, { sourceType: "module", plugins: ["jsx"] });
  const existing = ast.program.body.some((node) =>
    node.type === "ImportDeclaration" && node.source.value === importPath,
  );
  if (existing) return { file, source, transformed: source, changed: false };

  let pageFunction = null;
  traverse(ast, {
    ExportDefaultDeclaration(exportPath) {
      const declaration = exportPath.get("declaration");
      if (declaration.isFunctionDeclaration() || declaration.isArrowFunctionExpression() || declaration.isFunctionExpression()) {
        pageFunction = declaration;
        return;
      }
      if (declaration.isIdentifier()) {
        const binding = exportPath.scope.getBinding(declaration.node.name);
        const init = binding?.path?.isVariableDeclarator() ? binding.path.get("init") : null;
        if (init?.isArrowFunctionExpression() || init?.isFunctionExpression()) pageFunction = init;
      }
    },
  });
  if (!pageFunction) return { file, issue: "default export is not a page function" };

  let fragment = null;
  if (pageFunction.isArrowFunctionExpression() && pageFunction.get("body").isJSXFragment()) {
    fragment = pageFunction.node.body;
  } else {
    const returns = [];
    pageFunction.traverse({
      ReturnStatement(returnPath) {
        if (returnPath.getFunctionParent() === pageFunction) returns.push(returnPath);
      },
    });
    if (returns.length === 1 && returns[0].get("argument").isJSXFragment()) {
      fragment = returns[0].node.argument;
    }
  }
  if (!fragment) return { file, issue: "page must have one fragment return for safe wrapping" };

  let lastImport = null;
  for (const node of ast.program.body) {
    if (node.type === "ImportDeclaration") lastImport = node;
  }
  if (!lastImport) return { file, issue: "page has no imports to anchor the wrapper import" };

  const newline = source.includes("\r\n") ? "\r\n" : "\n";
  const edits = [
    {
      start: lastImport.end,
      end: lastImport.end,
      text: `${newline}import ToolRouteExperienceServer from "${importPath}";`,
    },
    {
      start: fragment.openingFragment.end,
      end: fragment.openingFragment.end,
      text: `<ToolRouteExperienceServer toolPath="${tool.link}">`,
    },
    {
      start: fragment.closingFragment.start,
      end: fragment.closingFragment.start,
      text: "</ToolRouteExperienceServer>",
    },
  ];
  let transformed = source;
  for (const edit of edits.sort((a, b) => b.start - a.start)) {
    transformed = `${transformed.slice(0, edit.start)}${edit.text}${transformed.slice(edit.end)}`;
  }
  return { file, source, transformed, changed: transformed !== source };
}

const results = tools.map(transformPage);
const issues = results.filter((result) => result.issue);
const changed = results.filter((result) => result.changed);
console.log(`${writeMode ? "Write" : "Dry-run"}: ${tools.length} pages; ${changed.length} would change; ${issues.length} need manual review.`);
for (const result of issues) console.log(`BLOCKED ${path.relative(root, result.file).replaceAll("\\", "/")}: ${result.issue}`);
if (writeMode && !issues.length) {
  for (const result of changed) fs.writeFileSync(result.file, result.transformed);
  console.log(`Updated ${changed.length} page wrappers.`);
} else if (!writeMode) {
  console.log("No files written. Review with git diff after rerunning with --write.");
}
if (issues.length) process.exitCode = 1;
