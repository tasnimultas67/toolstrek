#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";

const traverse = traverseModule.default ?? traverseModule;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const componentRoot = path.join(root, "app/(main)/tools-compo");
const writeMode = process.argv.includes("--write");
const helpMode = process.argv.includes("--help") || process.argv.includes("-h");
const packages = new Set(["html2canvas", "jspdf", "pdf-lib", "pdfjs-dist"]);

if (helpMode) {
  console.log("Usage: node scripts/migrate-heavy-imports.mjs [--dry-run | --write]");
  console.log("Dry-run is the default. --write converts heavy static imports used inside functions to on-demand imports.");
  process.exit(0);
}

function listSourceFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) return listSourceFiles(target);
    return /\.[cm]?jsx?$/u.test(entry.name) ? [target] : [];
  });
}

function isWorkerAssignment(referencePath, localName) {
  const assignmentPath = referencePath.findParent((candidate) => candidate.isAssignmentExpression());
  if (!assignmentPath) return null;
  const { left } = assignmentPath.node;
  if (
    left.type !== "MemberExpression" ||
    left.object.type !== "MemberExpression" ||
    left.object.object.type !== "Identifier" ||
    left.object.object.name !== localName ||
    left.object.property.name !== "GlobalWorkerOptions" ||
    left.property.name !== "workerSrc"
  ) return null;
  const statementPath = assignmentPath.findParent((candidate) => candidate.isExpressionStatement());
  return statementPath?.parentPath?.isProgram() ? statementPath : null;
}

function indentAt(source, offset) {
  const lineStart = source.lastIndexOf("\n", offset - 1) + 1;
  return source.slice(lineStart, offset).match(/^[\t ]*/u)?.[0] ?? "";
}

function getFunctionAsyncInsertion(functionPath, source) {
  const node = functionPath.node;
  if (node.async) return null;
  if (node.generator) return { error: "generator function" };
  if (functionPath.isArrowFunctionExpression() || functionPath.isFunctionExpression() || functionPath.isFunctionDeclaration()) {
    return { position: node.start, text: "async " };
  }
  if (functionPath.isObjectMethod()) return { position: node.start, text: "async " };
  if (functionPath.isClassMethod()) return { error: "class method requires manual review" };
  return { error: `unsupported function type ${node.type}` };
}

function dynamicBinding(specifier) {
  if (specifier.type === "ImportDefaultSpecifier") {
    return { kind: "named", imported: "default", local: specifier.local.name };
  }
  if (specifier.type === "ImportNamespaceSpecifier") {
    return { kind: "namespace", local: specifier.local.name };
  }
  return {
    kind: "named",
    imported: specifier.imported.name ?? specifier.imported.value,
    local: specifier.local.name,
  };
}

function buildDeclarations(bindingsByPackage, workerStatements, indent) {
  const declarations = [];
  for (const [packageName, bindingMap] of bindingsByPackage) {
    const bindings = [...bindingMap.values()];
    const namespace = bindings.filter((binding) => binding.kind === "namespace");
    const named = bindings.filter((binding) => binding.kind === "named");
    for (const binding of namespace) {
      declarations.push(`const ${binding.local} = await import("${packageName}");`);
    }
    if (named.length) {
      const fields = named.map(({ imported, local }) => imported === local ? imported : `${imported}: ${local}`);
      declarations.push(`const { ${fields.join(", ")} } = await import("${packageName}");`);
    }
    if (packageName === "pdfjs-dist") {
      for (const workerStatement of workerStatements) declarations.push(workerStatement);
    }
  }
  return declarations.map((line) => `${indent}${line}`).join("\n");
}

function transformFile(file) {
  const source = fs.readFileSync(file, "utf8");
  const ast = parse(source, { sourceType: "module", plugins: ["jsx"] });
  const imports = [];
  const workerAssignments = new Map();
  const functionImports = new Map();
  const issues = [];

  traverse(ast, {
    ImportDeclaration(importPath) {
      const packageName = importPath.node.source.value;
      if (!packages.has(packageName)) return;
      const importedBindings = importPath.node.specifiers.map(dynamicBinding);
      const workerStatementsForImport = new Map();

      for (let index = 0; index < importPath.node.specifiers.length; index += 1) {
        const bindingInfo = importedBindings[index];
        const binding = importPath.scope.getBinding(bindingInfo.local);
        if (!binding) {
          issues.push(`line ${importPath.node.loc.start.line}: cannot resolve ${bindingInfo.local}`);
          continue;
        }
        for (const referencePath of binding.referencePaths) {
          const workerPath = isWorkerAssignment(referencePath, bindingInfo.local);
          if (workerPath) {
            workerStatementsForImport.set(workerPath.node.start, workerPath);
            continue;
          }
          const functionPath = referencePath.findParent((candidate) => candidate.isFunction());
          if (!functionPath) {
            issues.push(`line ${referencePath.node.loc.start.line}: ${bindingInfo.local} is referenced outside a function`);
            continue;
          }
          if (functionPath.node.body.type !== "BlockStatement") {
            issues.push(`line ${referencePath.node.loc.start.line}: concise function body needs manual review`);
            continue;
          }
          if (functionPath.node.params.some((param) => referencePath.node.start < functionPath.node.body.start)) {
            issues.push(`line ${referencePath.node.loc.start.line}: ${bindingInfo.local} is used in a parameter default`);
            continue;
          }
          const functionKey = functionPath.node.start;
          if (!functionImports.has(functionKey)) functionImports.set(functionKey, { functionPath, packages: new Map() });
          const functionEntry = functionImports.get(functionKey);
          if (!functionEntry.packages.has(packageName)) functionEntry.packages.set(packageName, new Map());
          functionEntry.packages.get(packageName).set(bindingInfo.local, bindingInfo);
        }
      }

      for (const [position, statementPath] of workerStatementsForImport) {
        workerAssignments.set(position, statementPath);
      }
      imports.push({ start: importPath.node.start, end: importPath.node.end });
    },
  });

  const edits = [...imports.map(({ start, end }) => ({ start, end, text: "" }))];
  for (const [position, statementPath] of workerAssignments) {
    edits.push({ start: statementPath.node.start, end: statementPath.node.end, text: "" });
  }

  for (const { functionPath, packages: functionPackages } of functionImports.values()) {
    const node = functionPath.node;
    if (node.body.directives?.length) {
      issues.push(`line ${node.loc.start.line}: function directive prevents safe insertion`);
      continue;
    }
    const insertion = getFunctionAsyncInsertion(functionPath, source);
    if (insertion?.error) {
      issues.push(`line ${node.loc.start.line}: ${insertion.error}`);
      continue;
    }
    const parentCall = functionPath.parentPath?.isCallExpression() ? functionPath.parentPath : null;
    const hookName = parentCall?.node.callee.type === "Identifier" ? parentCall.node.callee.name : "";
    if (["useEffect", "useLayoutEffect", "useMemo", "useState", "useReducer"].includes(hookName)) {
      issues.push(`line ${node.loc.start.line}: callback passed to ${hookName}`);
      continue;
    }
    const enclosingVariable = functionPath.findParent((candidate) => candidate.isVariableDeclarator());
    const functionName = node.id?.name ?? enclosingVariable?.node.id?.name ?? "";
    if (/^[A-Z]/u.test(functionName)) {
      issues.push(`line ${node.loc.start.line}: component/render function cannot be made async`);
      continue;
    }

    if (insertion) {
      const declarationPath = functionPath.parentPath;
      if (
        declarationPath?.isExportNamedDeclaration() ||
        declarationPath?.isExportDefaultDeclaration()
      ) {
        issues.push(`line ${node.loc.start.line}: exported sync function needs caller review before becoming async`);
        continue;
      }

      const binding = functionName ? functionPath.scope.getBinding(functionName) : null;
      const unsafeReference = binding?.referencePaths.find((referencePath) => {
        const attributePath = referencePath.findParent((candidate) => candidate.isJSXAttribute());
        if (/^on[A-Z]/u.test(attributePath?.node.name?.name ?? "")) return false;

        const callPath = referencePath.parentPath;
        const isDirectCall = callPath?.isCallExpression() && callPath.node.callee === referencePath.node;
        return !(
          isDirectCall &&
          callPath.parentPath?.isAwaitExpression() &&
          callPath.parentPath.node.argument === callPath.node
        );
      });
      if (unsafeReference) {
        issues.push(`line ${unsafeReference.node.loc.start.line}: ${functionName} has a caller that is not an awaited call or direct JSX event handler`);
        continue;
      }
    }

    const workerStatements = [...workerAssignments.values()]
      .filter((statementPath) => statementPath.node.expression.left.object.object.name === "pdfjsLib")
      .map((statementPath) => source.slice(statementPath.node.start, statementPath.node.end).trim());
    const firstStatement = node.body.body[0];
    const indent = firstStatement
      ? indentAt(source, firstStatement.start)
      : `${indentAt(source, node.start)}  `;
    const declarationLines = buildDeclarations(functionPackages, workerStatements, indent);
    if (declarationLines) {
      edits.push({ start: node.body.start + 1, end: node.body.start + 1, text: `\n${declarationLines}` });
    }
    if (insertion) edits.push({ start: insertion.position, end: insertion.position, text: insertion.text });
  }

  if (issues.length) return { file, source, issues, transformed: null, edits: [] };
  let transformed = source;
  for (const edit of edits.sort((a, b) => b.start - a.start || b.end - a.end)) {
    transformed = `${transformed.slice(0, edit.start)}${edit.text}${transformed.slice(edit.end)}`;
  }
  return { file, source, issues, transformed, edits };
}

const results = listSourceFiles(componentRoot).map(transformFile).filter((result) => result.edits.length || result.issues.length);
const failures = results.filter((result) => result.issues.length);
console.log(`${writeMode ? "Write" : "Dry-run"}: ${results.length} source files with heavy static imports; ${failures.length} need manual review.`);
for (const result of results) {
  const relative = path.relative(root, result.file).replaceAll("\\", "/");
  if (result.issues.length) {
    console.log(`BLOCKED ${relative}: ${result.issues.join("; ")}`);
  } else {
    console.log(`${writeMode ? "UPDATED" : "WOULD UPDATE"} ${relative}`);
    if (writeMode) fs.writeFileSync(result.file, result.transformed);
  }
}

if (failures.length) process.exitCode = 1;
else if (!writeMode) console.log("No files written. Review the diff after rerunning with --write.");
