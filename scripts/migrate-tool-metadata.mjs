#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import generateModule from "@babel/generator";

const traverse = traverseModule.default ?? traverseModule;
const generate = generateModule.default ?? generateModule;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TOOLS_FILE = path.join(ROOT, "lib/toolsData.json");
const PAGES_ROOT = path.join(ROOT, "app/(main)/tools");
const STRUCTURED_DATA_IMPORT = "@/app/(main)/tools-compo/ToolStructuredData";
const dummyTextModulePath = path.join(ROOT, "lib/dummyTextLanguages.js");
const dummyTextHelpers = await import(pathToFileURL(dummyTextModulePath).href);
const parseCache = new Map();
const externalExportCache = new Map();
const DEFAULT_MIGRATION_DATE = "2026-12-13";

const args = new Set(process.argv.slice(2));
const writeMode = args.has("--write");
const helpMode = args.has("--help") || args.has("-h");
const dateArg = process.argv.slice(2).find((arg) => arg.startsWith("--date="));
const migrationDate = dateArg?.slice("--date=".length) || DEFAULT_MIGRATION_DATE;

if (helpMode) {
  console.log("Usage: node scripts/migrate-tool-metadata.mjs [--dry-run | --write] [--date=YYYY-MM-DD]");
  console.log("Dry-run is the default. --write applies the reviewed migration to registered tool pages and toolsData.json.");
  process.exit(0);
}

if ([...args].some((arg) => !["--write", "--dry-run", "--help", "-h"].includes(arg) && !arg.startsWith("--date="))) {
  console.error("Unknown argument. Use --help for usage.");
  process.exit(2);
}
if (!/^\d{4}-\d{2}-\d{2}$/u.test(migrationDate) || Number.isNaN(Date.parse(`${migrationDate}T00:00:00Z`))) {
  console.error("--date must be a valid YYYY-MM-DD date.");
  process.exit(2);
}
if (writeMode && args.has("--dry-run")) {
  console.error("Choose either --write or --dry-run.");
  process.exit(2);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function parseModule(filePath) {
  const resolved = path.resolve(filePath);
  if (parseCache.has(resolved)) return parseCache.get(resolved);
  if (!fs.existsSync(resolved)) throw new Error(`Missing source module: ${path.relative(ROOT, resolved)}`);
  const code = fs.readFileSync(resolved, "utf8");
  const ast = parse(code, { sourceType: "module", plugins: ["jsx"] });
  const context = { filePath: resolved, code, ast, locals: new Map(), imports: new Map(), functions: new Map() };

  for (const statement of ast.program.body) {
    const declaration = statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
    if (declaration?.type === "VariableDeclaration") {
      for (const item of declaration.declarations) {
        if (item.id.type === "Identifier") context.locals.set(item.id.name, item.init);
      }
    } else if (declaration?.type === "FunctionDeclaration" && declaration.id) {
      context.functions.set(declaration.id.name, declaration);
    }

    if (statement.type === "ImportDeclaration") {
      for (const specifier of statement.specifiers) {
        const imported = specifier.type === "ImportDefaultSpecifier"
          ? "default"
          : specifier.type === "ImportNamespaceSpecifier"
            ? "*"
            : specifier.imported.name ?? specifier.imported.value;
        context.imports.set(specifier.local.name, { source: statement.source.value, imported });
      }
    }
  }

  parseCache.set(resolved, context);
  return context;
}

function resolveModulePath(fromFile, source) {
  let candidate;
  if (source.startsWith("@/")) candidate = path.resolve(ROOT, source.slice(2));
  else if (source.startsWith(".")) candidate = path.resolve(path.dirname(fromFile), source);
  else return null;

  const candidates = [candidate, `${candidate}.js`, `${candidate}.jsx`, `${candidate}.mjs`, `${candidate}.json`, path.join(candidate, "index.js")];
  return candidates.find((filePath) => fs.existsSync(filePath)) ?? null;
}

function findExportInitializer(modulePath, exportName) {
  const context = parseModule(modulePath);
  if (modulePath.endsWith(".json")) {
    const json = readJson(modulePath);
    return { context, node: { type: "JsonValue", value: json[exportName] } };
  }

  for (const statement of context.ast.program.body) {
    if (statement.type === "ExportNamedDeclaration") {
      const declaration = statement.declaration;
      if (declaration?.type === "VariableDeclaration") {
        const item = declaration.declarations.find((entry) => entry.id.type === "Identifier" && entry.id.name === exportName);
        if (item) return { context, node: item.init };
      }
      if (declaration?.type === "FunctionDeclaration" && declaration.id?.name === exportName) {
        return { context, node: declaration };
      }
      const specifier = statement.specifiers?.find((entry) => (entry.exported.name ?? entry.exported.value) === exportName);
      if (specifier && statement.source) {
        const forwardedPath = resolveModulePath(modulePath, statement.source.value);
        if (!forwardedPath) break;
        return findExportInitializer(forwardedPath, specifier.local.name ?? specifier.local.value);
      }
    }
    if (statement.type === "ExportDefaultDeclaration" && exportName === "default") {
      return { context, node: statement.declaration };
    }
  }
  throw new Error(`Cannot statically resolve export ${exportName} from ${path.relative(ROOT, modulePath)}`);
}

function propertyKey(node, context, resolving) {
  if (!node) throw new Error("Object property has no key.");
  if (!node.computed && node.type === "Identifier") return node.name;
  return String(evaluate(node, context, resolving));
}

function evaluateFunction(functionValue, values, resolving) {
  const child = { ...functionValue.context, locals: new Map(functionValue.context.locals), imports: functionValue.context.imports, functions: functionValue.context.functions };
  child.env = new Map(functionValue.context.env ?? []);
  for (const [index, parameter] of functionValue.node.params.entries()) {
    if (parameter.type !== "Identifier") throw new Error(`Unsupported static function parameter: ${parameter.type}`);
    child.env.set(parameter.name, values[index]);
  }

  const body = functionValue.node.body;
  if (body.type !== "BlockStatement") return evaluate(body, child, resolving);
  for (const statement of body.body) {
    if (statement.type === "ReturnStatement") return statement.argument ? evaluate(statement.argument, child, resolving) : undefined;
    if (statement.type === "VariableDeclaration") {
      for (const declaration of statement.declarations) {
        if (declaration.id.type !== "Identifier") throw new Error("Unsupported destructuring in static function.");
        child.env.set(declaration.id.name, evaluate(declaration.init, child, resolving));
      }
      continue;
    }
    if (statement.type === "IfStatement") {
      const branch = evaluate(statement.test, child, resolving) ? statement.consequent : statement.alternate;
      if (branch?.type === "ReturnStatement") return branch.argument ? evaluate(branch.argument, child, resolving) : undefined;
      if (branch?.type === "BlockStatement") {
        const returned = branch.body.find((entry) => entry.type === "ReturnStatement");
        if (returned) return returned.argument ? evaluate(returned.argument, child, resolving) : undefined;
      }
      continue;
    }
    if (statement.type === "ExpressionStatement") {
      evaluate(statement.expression, child, resolving);
      continue;
    }
    throw new Error(`Unsupported statement in static function: ${statement.type}`);
  }
  return undefined;
}

function resolveIdentifier(name, context, resolving) {
  if (context.env?.has(name)) return context.env.get(name);
  if (name === "undefined") return undefined;
  if (name === "NaN") return Number.NaN;

  if (context.locals.has(name)) {
    const key = `${context.filePath}:${name}`;
    if (resolving.has(key)) throw new Error(`Circular static reference: ${name}`);
    const nextResolving = new Set(resolving).add(key);
    return evaluate(context.locals.get(name), context, nextResolving);
  }
  if (context.functions.has(name)) return { kind: "ast-function", node: context.functions.get(name), context };

  const imported = context.imports.get(name);
  if (!imported) throw new Error(`Unresolved identifier: ${name}`);
  const modulePath = resolveModulePath(context.filePath, imported.source);
  if (!modulePath) throw new Error(`Cannot statically resolve external import ${imported.source}`);

  if (path.resolve(modulePath) === path.resolve(dummyTextModulePath) && ["getDummyTextLanguage", "getDummyTextMetadata"].includes(imported.imported)) {
    return { kind: "trusted-function", fn: dummyTextHelpers[imported.imported], name: imported.imported };
  }

  const key = `${modulePath}:${imported.imported}`;
  if (externalExportCache.has(key)) return externalExportCache.get(key);
  if (resolving.has(key)) throw new Error(`Circular static import: ${imported.source}#${imported.imported}`);
  const nextResolving = new Set(resolving).add(key);
  const exported = findExportInitializer(modulePath, imported.imported);
  const value = evaluate(exported.node, exported.context, nextResolving);
  externalExportCache.set(key, value);
  return value;
}

function evaluate(node, context, resolving = new Set()) {
  if (!node) return undefined;
  switch (node.type) {
    case "JsonValue":
      return node.value;
    case "StringLiteral":
    case "NumericLiteral":
    case "BooleanLiteral":
      return node.value;
    case "NullLiteral":
      return null;
    case "BigIntLiteral":
      return Number(node.value);
    case "Identifier":
      return resolveIdentifier(node.name, context, resolving);
    case "ArrayExpression": {
      const values = [];
      for (const element of node.elements) {
        if (!element) values.push(null);
        else if (element.type === "SpreadElement") values.push(...evaluate(element.argument, context, resolving));
        else values.push(evaluate(element, context, resolving));
      }
      return values;
    }
    case "ObjectExpression": {
      const value = {};
      for (const property of node.properties) {
        if (property.type === "SpreadElement") {
          Object.assign(value, evaluate(property.argument, context, resolving));
        } else if (property.type === "ObjectProperty") {
          value[propertyKey(property.key, context, resolving)] = evaluate(property.value, context, resolving);
        } else {
          throw new Error(`Unsupported object member: ${property.type}`);
        }
      }
      return value;
    }
    case "TemplateLiteral": {
      let result = node.quasis[0].value.cooked ?? node.quasis[0].value.raw;
      for (let index = 0; index < node.expressions.length; index += 1) {
        result += String(evaluate(node.expressions[index], context, resolving));
        result += node.quasis[index + 1].value.cooked ?? node.quasis[index + 1].value.raw;
      }
      return result;
    }
    case "UnaryExpression": {
      const value = evaluate(node.argument, context, resolving);
      if (node.operator === "-") return -value;
      if (node.operator === "+") return Number(value);
      if (node.operator === "!") return !value;
      if (node.operator === "typeof") return typeof value;
      throw new Error(`Unsupported unary operator: ${node.operator}`);
    }
    case "BinaryExpression": {
      const left = evaluate(node.left, context, resolving);
      const right = evaluate(node.right, context, resolving);
      if (node.operator === "+") return left + right;
      if (node.operator === "-") return left - right;
      if (node.operator === "*") return left * right;
      if (node.operator === "/") return left / right;
      throw new Error(`Unsupported binary operator: ${node.operator}`);
    }
    case "LogicalExpression": {
      const left = evaluate(node.left, context, resolving);
      if (node.operator === "&&") return left && evaluate(node.right, context, resolving);
      if (node.operator === "||") return left || evaluate(node.right, context, resolving);
      if (node.operator === "??") return left ?? evaluate(node.right, context, resolving);
      throw new Error(`Unsupported logical operator: ${node.operator}`);
    }
    case "ConditionalExpression":
      return evaluate(node.test, context, resolving)
        ? evaluate(node.consequent, context, resolving)
        : evaluate(node.alternate, context, resolving);
    case "MemberExpression":
    case "OptionalMemberExpression": {
      const object = evaluate(node.object, context, resolving);
      if (object == null && node.optional) return undefined;
      const property = node.computed ? evaluate(node.property, context, resolving) : node.property.name;
      return object?.[property];
    }
    case "ArrowFunctionExpression":
    case "FunctionExpression":
      return { kind: "ast-function", node, context };
    case "FunctionDeclaration":
      return { kind: "ast-function", node, context };
    case "CallExpression":
    case "OptionalCallExpression": {
      const values = node.arguments.map((argument) => argument.type === "SpreadElement"
        ? evaluate(argument.argument, context, resolving)
        : evaluate(argument, context, resolving));
      const flatValues = values.flatMap((value, index) => node.arguments[index].type === "SpreadElement" ? value : [value]);
      if (node.callee.type === "MemberExpression" || node.callee.type === "OptionalMemberExpression") {
        const receiver = evaluate(node.callee.object, context, resolving);
        const method = node.callee.computed
          ? evaluate(node.callee.property, context, resolving)
          : node.callee.property.name;
        if (node.callee.object.type === "Identifier" && node.callee.object.name === "Object" && method === "freeze") {
          return flatValues[0];
        }
        if (method === "map" && Array.isArray(receiver)) {
          const callback = flatValues[0];
          if (callback?.kind !== "ast-function") throw new Error("Only static arrow functions are allowed in .map().");
          return receiver.map((item, index) => evaluateFunction(callback, [item, index, receiver], resolving));
        }
        if (method === "filter" && Array.isArray(receiver)) {
          const callback = flatValues[0];
          if (callback?.kind !== "ast-function") throw new Error("Only static arrow functions are allowed in .filter().");
          return receiver.filter((item, index) => evaluateFunction(callback, [item, index, receiver], resolving));
        }
        if (method === "flatMap" && Array.isArray(receiver)) {
          const callback = flatValues[0];
          if (callback?.kind !== "ast-function") throw new Error("Only static arrow functions are allowed in .flatMap().");
          return receiver.flatMap((item, index) => evaluateFunction(callback, [item, index, receiver], resolving));
        }
        if (method === "slice" && Array.isArray(receiver)) return receiver.slice(...flatValues);
        if (method === "toLowerCase" && typeof receiver === "string") return receiver.toLowerCase();
        if (method === "toUpperCase" && typeof receiver === "string") return receiver.toUpperCase();
        if (method === "join" && Array.isArray(receiver)) return receiver.join(...flatValues);
        throw new Error(`Unsupported static method call: ${String(method)}`);
      }

      if (node.callee.type === "Identifier" && node.callee.name === "Object") {
        const method = node.callee.name;
        if (method === "freeze") return flatValues[0];
      }

      const callee = node.callee.type === "Identifier"
        ? resolveIdentifier(node.callee.name, context, resolving)
        : null;
      if (callee?.kind === "trusted-function") return callee.fn(...flatValues);
      if (callee?.kind === "ast-function") return evaluateFunction(callee, flatValues, resolving);
      throw new Error("Unsupported static function call.");
    }
    case "NewExpression": {
      if (node.callee.type === "Identifier" && node.callee.name === "URL") {
        const values = node.arguments.map((argument) => evaluate(argument, context, resolving));
        return new URL(...values).href;
      }
      throw new Error(`Unsupported static constructor: ${node.callee.name ?? node.callee.type}`);
    }
    case "ParenthesizedExpression":
      return evaluate(node.expression, context, resolving);
    default:
      throw new Error(`Unsupported static value: ${node.type}`);
  }
}

function walk(node, visitor) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visitor);
    return;
  }
  if (typeof node.type === "string") visitor(node);
  for (const [key, value] of Object.entries(node)) {
    if (!["loc", "start", "end", "tokens", "comments"].includes(key)) walk(value, visitor);
  }
}

function normalizeBrokenImages(metadata, slug) {
  let removed = 0;
  const brokenPath = new RegExp(`(?:^|/)og/${slug}\\.jpg(?:[?#].*)?$`, "i");
  for (const field of ["openGraph", "twitter"]) {
    const imageList = metadata[field]?.images;
    if (!Array.isArray(imageList)) continue;
    const remaining = imageList.filter((item) => {
      const url = typeof item === "string" ? item : item?.url;
      if (typeof url === "string" && brokenPath.test(url)) {
        removed += 1;
        return false;
      }
      return true;
    });
    if (remaining.length) metadata[field].images = remaining;
    else delete metadata[field].images;
  }
  return removed;
}

function findMetadataExport(context) {
  for (const statement of context.ast.program.body) {
    if (statement.type !== "ExportNamedDeclaration" || statement.declaration?.type !== "VariableDeclaration") continue;
    for (const declarator of statement.declaration.declarations) {
      if (declarator.id.type === "Identifier" && declarator.id.name === "metadata") {
        return { statement, declarator, call: declarator.init };
      }
    }
  }
  return null;
}

function extractMetadata(context, catalogEntry, routePath) {
  const metadataExport = findMetadataExport(context);
  if (!metadataExport) {
    if (catalogEntry.seoMetadata && context.code.includes(`withToolMetadata("${routePath}")`)) {
      return { metadata: catalogEntry.seoMetadata, exportNode: null, alreadyMigrated: true };
    }
    throw new Error("No supported metadata export found.");
  }
  const { call } = metadataExport;
  if (call?.type !== "CallExpression" || call.callee.type !== "Identifier" || call.callee.name !== "withToolMetadata") {
    throw new Error("Metadata must be exported through withToolMetadata().");
  }
  const pathValue = evaluate(call.arguments[0], context);
  if (pathValue !== routePath) throw new Error(`Metadata route path ${JSON.stringify(pathValue)} does not match catalog path ${routePath}.`);

  if (!call.arguments[1]) {
    if (!catalogEntry.seoMetadata) throw new Error("Metadata was already reduced but the catalog has no seoMetadata.");
    return { metadata: catalogEntry.seoMetadata, exportNode: metadataExport.statement, alreadyMigrated: true };
  }
  if (call.arguments[1].type !== "ObjectExpression") throw new Error("Metadata argument must be an object literal.");

  const metadata = evaluate(call.arguments[1], context);
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) throw new Error("Metadata must resolve to a plain object.");
  return { metadata, exportNode: metadataExport.statement, alreadyMigrated: false };
}

function getStructuredScripts(context) {
  const scripts = [];
  walk(context.ast, (node) => {
    if (node.type !== "JSXElement" || node.openingElement.name?.name !== "script") return;
    const typeAttribute = node.openingElement.attributes.find((attribute) => attribute.type === "JSXAttribute" && attribute.name?.name === "type");
    if (typeAttribute?.value?.value !== "application/ld+json") return;
    const htmlAttribute = node.openingElement.attributes.find((attribute) => attribute.type === "JSXAttribute" && attribute.name?.name === "dangerouslySetInnerHTML");
    const expression = htmlAttribute?.value?.expression;
    const html = expression?.properties?.find((property) => property.key?.name === "__html")?.value;
    if (html?.type === "Identifier" && html.name === "toolStructuredDataJson") return;
    if (
      html?.type === "CallExpression" &&
      html.callee.type === "Identifier" &&
      html.callee.name === "getToolStructuredDataJson"
    ) return;
    if (html?.type !== "CallExpression" || html.callee.type !== "MemberExpression" || html.callee.object.name !== "JSON" || html.callee.property.name !== "stringify") {
      throw new Error("JSON-LD script must use JSON.stringify(staticData).");
    }
    const evaluationContext = localContextForNode(context, node);
    const payload = evaluate(html.arguments[0], evaluationContext);
    if (!payload || typeof payload !== "object") throw new Error("JSON-LD payload must resolve to an object or array.");
    scripts.push({ node, payload });
  });
  return scripts;
}

function localContextForNode(context, targetNode) {
  let containingFunction = null;
  function findFunction(node, activeFunction = null) {
    if (!node || typeof node !== "object" || containingFunction) return;
    if (Array.isArray(node)) {
      for (const child of node) findFunction(child, activeFunction);
      return;
    }
    const nextFunction = ["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"].includes(node.type)
      ? node
      : activeFunction;
    if (node === targetNode) {
      containingFunction = nextFunction;
      return;
    }
    for (const [key, value] of Object.entries(node)) {
      if (!["loc", "start", "end", "tokens", "comments"].includes(key)) findFunction(value, nextFunction);
    }
  }
  findFunction(context.ast);
  if (!containingFunction) return context;

  const locals = new Map(context.locals);
  const functionNames = new Set();
  function collectFunctionBindings(node, isRoot = false) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach((child) => collectFunctionBindings(child));
      return;
    }
    if (!isRoot && ["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"].includes(node.type)) return;
    if (node.type === "VariableDeclarator" && node.id.type === "Identifier") {
      if (functionNames.has(node.id.name)) {
        throw new Error(`Ambiguous function-local static binding: ${node.id.name}`);
      }
      functionNames.add(node.id.name);
      locals.set(node.id.name, node.init);
    }
    for (const [key, value] of Object.entries(node)) {
      if (!["loc", "start", "end", "tokens", "comments"].includes(key)) collectFunctionBindings(value);
    }
  }
  collectFunctionBindings(containingFunction.body, true);
  return { ...context, locals };
}

function routePageFunction(context) {
  const defaultExport = context.ast.program.body.find((statement) => statement.type === "ExportDefaultDeclaration");
  if (!defaultExport) throw new Error("No default page export found.");
  const declaration = defaultExport.declaration;
  if (declaration.type === "FunctionDeclaration") return declaration;
  if (declaration.type === "Identifier") {
    const init = context.locals.get(declaration.name);
    if (init?.type === "ArrowFunctionExpression" || init?.type === "FunctionExpression") return init;
  }
  throw new Error(`Unsupported default page export: ${declaration.type}`);
}

function returnExpressions(pageFunction) {
  if (pageFunction.type === "ArrowFunctionExpression" && pageFunction.body.type !== "BlockStatement") {
    return [pageFunction.body];
  }
  const returns = [];
  function visit(node, root = false) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach((child) => visit(child));
      return;
    }
    if (node.type === "ReturnStatement") {
      if (!node.argument) throw new Error("Page has a return without a JSX expression.");
      returns.push(node.argument);
      return;
    }
    if (!root && ["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"].includes(node.type)) return;
    for (const [key, value] of Object.entries(node)) {
      if (!["loc", "start", "end", "tokens", "comments"].includes(key)) visit(value);
    }
  }
  visit(pageFunction.body, true);
  return returns;
}

function lineStart(code, index) {
  const newline = code.lastIndexOf("\n", index - 1);
  return newline < 0 ? 0 : newline + 1;
}

function removeNodeWithLineWhitespace(code, node) {
  let start = lineStart(code, node.start);
  if (code.slice(start, node.start).trim()) start = node.start;
  let end = node.end;
  const rest = code.slice(end);
  const newline = rest.match(/^[ \t]*\r?\n/u);
  if (newline) end += newline[0].length;
  return { start, end, text: "" };
}

function applyEdits(code, edits) {
  const sorted = [...edits].sort((left, right) => right.start - left.start || right.end - left.end);
  let result = code;
  let previousStart = Number.POSITIVE_INFINITY;
  for (const edit of sorted) {
    if (edit.end > previousStart) throw new Error("Overlapping codemod edits detected; refusing to write.");
    result = result.slice(0, edit.start) + edit.text + result.slice(edit.end);
    previousStart = edit.start;
  }
  return result.replace(/(?:\r?\n[ \t]*){3,}/gu, (match) => match.includes("\r\n") ? "\r\n\r\n" : "\n\n");
}

function removeUnusedTopLevelBindings(code, filePath) {
  let current = code;
  for (let pass = 0; pass < 8; pass += 1) {
    const context = parseModuleFromCode(filePath, current);
    const edits = [];
    const handledImports = new Set();
    const handledDeclarations = new Set();
    traverse(context.ast, {
      Program(programPath) {
        for (const binding of Object.values(programPath.scope.bindings)) {
          if (binding.referenced || binding.path.scope !== programPath.scope) continue;
          if (binding.path.isImportSpecifier() || binding.path.isImportDefaultSpecifier() || binding.path.isImportNamespaceSpecifier()) {
            const declarationPath = binding.path.parentPath;
            if (handledImports.has(declarationPath.node)) continue;
            handledImports.add(declarationPath.node);
            const unreferenced = declarationPath.get("specifiers").filter((specifierPath) => {
              const specBinding = programPath.scope.getBinding(specifierPath.node.local.name);
              return !specBinding?.referenced;
            });
            if (unreferenced.length === declarationPath.node.specifiers.length) {
              edits.push(removeNodeWithLineWhitespace(current, declarationPath.node));
            } else if (unreferenced.length) {
              const specifiers = declarationPath.node.specifiers.filter((specifier) => {
                const specBinding = programPath.scope.getBinding(specifier.local.name);
                return specBinding?.referenced;
              });
              const replacement = generate({ ...declarationPath.node, specifiers }, { comments: true }).code;
              edits.push({ start: declarationPath.node.start, end: declarationPath.node.end, text: replacement });
            }
            continue;
          }
          if (!binding.path.isVariableDeclarator() && !binding.path.isFunctionDeclaration()) continue;
          const variableDeclarationPath = binding.path.isVariableDeclarator() ? binding.path.parentPath : null;
          const statementPath = binding.path.isVariableDeclarator()
            ? (variableDeclarationPath.parentPath.isExportNamedDeclaration() ? variableDeclarationPath.parentPath : variableDeclarationPath)
            : binding.path;
          if (statementPath.parentPath?.type !== "Program") continue;
          if (statementPath.isExportNamedDeclaration()) continue;
          if (handledDeclarations.has(statementPath.node)) continue;
          handledDeclarations.add(statementPath.node);

          if (binding.path.isVariableDeclarator()) {
            const declaration = variableDeclarationPath.node;
            const unusedDeclarators = declaration.declarations.filter((declarator) => {
              const ids = [];
              walk(declarator.id, (node) => { if (node.type === "Identifier") ids.push(node.name); });
              return ids.every((name) => !programPath.scope.getBinding(name)?.referenced);
            });
            if (!unusedDeclarators.length) continue;
            if (unusedDeclarators.length === declaration.declarations.length) {
              edits.push(removeNodeWithLineWhitespace(current, statementPath.node));
            } else {
              const remaining = declaration.declarations.filter((declarator) => !unusedDeclarators.includes(declarator));
              const replacement = generate({ ...declaration, declarations: remaining }, { comments: true }).code;
              edits.push({ start: statementPath.node.start, end: statementPath.node.end, text: replacement });
            }
          } else {
            edits.push(removeNodeWithLineWhitespace(current, statementPath.node));
          }
        }
      },
    });
    if (!edits.length) return current;
    current = applyEdits(current, edits);
  }
  throw new Error(`Could not clean unused metadata bindings in ${path.relative(ROOT, filePath)}.`);
}

function parseModuleFromCode(filePath, code) {
  const ast = parse(code, { sourceType: "module", plugins: ["jsx"] });
  const context = { filePath, code, ast, locals: new Map(), imports: new Map(), functions: new Map() };
  for (const statement of ast.program.body) {
    const declaration = statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
    if (declaration?.type === "VariableDeclaration") {
      for (const item of declaration.declarations) if (item.id.type === "Identifier") context.locals.set(item.id.name, item.init);
    } else if (declaration?.type === "FunctionDeclaration" && declaration.id) context.functions.set(declaration.id.name, declaration);
    if (statement.type === "ImportDeclaration") {
      for (const specifier of statement.specifiers) {
        const imported = specifier.type === "ImportDefaultSpecifier" ? "default" : specifier.type === "ImportNamespaceSpecifier" ? "*" : specifier.imported.name ?? specifier.imported.value;
        context.imports.set(specifier.local.name, { source: statement.source.value, imported });
      }
    }
  }
  return context;
}

function structuredDataScript(routePath) {
  return `<ToolStructuredData toolPath="${routePath}" />`;
}

function transformPage(context, routePath, alreadyMigrated) {
  const edits = [];
  const metadataExport = findMetadataExport(context);
  if (metadataExport && !alreadyMigrated) {
    edits.push({
      start: metadataExport.statement.start,
      end: metadataExport.statement.end,
      text: `export const metadata = withToolMetadata(${JSON.stringify(routePath)});`,
    });
  }

  const scripts = getStructuredScripts(context);
  for (const { node } of scripts) edits.push(removeNodeWithLineWhitespace(context.code, node));

  let hasRenderer = false;
  walk(context.ast, (node) => {
    if (node.type !== "JSXElement") return;
    if (node.openingElement.name?.name === "ToolStructuredData") {
      const pathAttribute = node.openingElement.attributes.find((attribute) =>
        attribute.type === "JSXAttribute" && attribute.name?.name === "toolPath",
      );
      if (pathAttribute?.value?.value !== routePath) {
        throw new Error(`ToolStructuredData path ${JSON.stringify(pathAttribute?.value?.value)} does not match ${routePath}.`);
      }
      hasRenderer = true;
      return;
    }
    if (node.openingElement.name?.name !== "script") return;
    const typeAttribute = node.openingElement.attributes.find((attribute) => attribute.type === "JSXAttribute" && attribute.name?.name === "type");
    if (typeAttribute?.value?.value !== "application/ld+json") return;
    const htmlAttribute = node.openingElement.attributes.find((attribute) => attribute.type === "JSXAttribute" && attribute.name?.name === "dangerouslySetInnerHTML");
    const html = htmlAttribute?.value?.expression?.properties?.find((property) => property.key?.name === "__html")?.value;
    if (html?.type !== "Identifier" || html.name !== "toolStructuredDataJson") return;
    edits.push({ start: node.start, end: node.end, text: structuredDataScript(routePath) });
    hasRenderer = true;
  });

  walk(context.ast, (node) => {
    if (node.type === "JSXExpressionContainer" &&
      node.expression.type === "CallExpression" &&
      node.expression.callee.type === "Identifier" &&
      node.expression.callee.name === "ToolStructuredData") {
      const argument = node.expression.arguments[0];
      const pathProperty = argument?.properties?.find((property) => property.key?.name === "toolPath");
      const pathValue = pathProperty?.value?.value;
      if (pathValue !== routePath) {
        throw new Error(`ToolStructuredData path ${JSON.stringify(pathValue)} does not match ${routePath}.`);
      }
      edits.push({ start: node.start, end: node.end, text: structuredDataScript(routePath) });
      hasRenderer = true;
      return;
    }
  });

  const pageFunction = routePageFunction(context);
  for (const returned of returnExpressions(pageFunction)) {
    if (returned.type !== "JSXFragment") continue;
    for (const child of returned.children) {
      if (
        child.type === "JSXExpressionContainer" &&
        ["JSXElement", "JSXFragment"].includes(child.expression.type)
      ) {
        edits.push({
          start: child.start,
          end: child.end,
          text: context.code.slice(child.expression.start, child.expression.end),
        });
      }
    }
  }

  if (!hasRenderer) {
    const returns = returnExpressions(pageFunction);
    if (!returns.length) throw new Error("Default page has no return expression.");
    for (const expression of returns) {
      const expressionIsJsx = ["JSXElement", "JSXFragment"].includes(expression.type);
      edits.push({
        start: expression.start,
        end: expression.start,
        text: `<> ${structuredDataScript(routePath)}${expressionIsJsx ? "" : "{"}`,
      });
      edits.push({ start: expression.end, end: expression.end, text: expressionIsJsx ? "</>" : "}</>" });
    }
  }

  let transformed = applyEdits(context.code, edits);
  const transformedContext = parseModuleFromCode(context.filePath, transformed);
  const imports = transformedContext.ast.program.body.filter((statement) => statement.type === "ImportDeclaration");
  const structuredImport = imports.find((statement) => statement.source.value === STRUCTURED_DATA_IMPORT);
  const desiredImport = `import ToolStructuredData from ${JSON.stringify(STRUCTURED_DATA_IMPORT)};`;
  if (structuredImport) {
    const hasDefaultRenderer = structuredImport.specifiers.some((specifier) =>
      specifier.type === "ImportDefaultSpecifier" && specifier.local.name === "ToolStructuredData",
    );
    if (!hasDefaultRenderer) {
      transformed = applyEdits(transformed, [{ start: structuredImport.start, end: structuredImport.end, text: desiredImport }]);
    }
  } else {
    const insertAt = imports.length ? imports.at(-1).end : 0;
    const newline = transformed.includes("\r\n") ? "\r\n" : "\n";
    transformed = `${transformed.slice(0, insertAt)}${newline}${desiredImport}${transformed.slice(insertAt)}`;
  }

  transformed = removeUnusedTopLevelBindings(transformed, context.filePath);
  return { code: transformed, removedStructuredScripts: scripts.length };
}

function validateMetadata(tool, routePath) {
  if (!tool.seoMetadata || typeof tool.seoMetadata !== "object" || Array.isArray(tool.seoMetadata)) {
    throw new Error(`${routePath} did not produce a seoMetadata object.`);
  }
  for (const field of ["title", "description"]) {
    if (tool.seoMetadata[field] !== undefined && typeof tool.seoMetadata[field] !== "string") {
      throw new Error(`${routePath} seoMetadata.${field} must be a string.`);
    }
  }
  const canonical = tool.seoMetadata.alternates?.canonical;
  if (canonical && new URL(canonical).pathname !== routePath) throw new Error(`${routePath} has a non-self canonical: ${canonical}`);
  if (tool.structuredData !== undefined && !Array.isArray(tool.structuredData)) {
    throw new Error(`${routePath} structuredData must be an array.`);
  }
}

const catalog = readJson(TOOLS_FILE);
if (!Array.isArray(catalog)) throw new Error("lib/toolsData.json must contain an array.");

const outputs = [];
const errors = [];
const stats = { pages: catalog.length, metadataMoved: 0, jsonLdScriptsMoved: 0, breadcrumbSchemasReplaced: 0, brokenOgOverridesRemoved: 0, wrappersChanged: 0 };
const updatedCatalog = catalog.map((tool) => ({ ...tool }));

for (let index = 0; index < catalog.length; index += 1) {
  const tool = catalog[index];
  const routePath = tool.link;
  const slug = routePath?.slice("/tools/".length);
  const pagePath = path.join(PAGES_ROOT, slug ?? "", "page.js");
  try {
    if (!/^\/tools\/[a-z0-9-]+$/u.test(routePath ?? "")) throw new Error(`Invalid catalog path: ${routePath}`);
    const source = fs.readFileSync(pagePath, "utf8");
    const context = parseModuleFromCode(pagePath, source);
    const metadataResult = extractMetadata(context, tool, routePath);
    const oldScripts = getStructuredScripts(context);
    let schemaData;
    if (oldScripts.length) {
      schemaData = oldScripts.map((entry) => entry.payload);
      stats.jsonLdScriptsMoved += oldScripts.length;
    } else {
      schemaData = Array.isArray(tool.structuredData) ? tool.structuredData : [];
    }
    const nextTool = updatedCatalog[index];
    nextTool.seoMetadata = structuredClone(metadataResult.metadata);
    nextTool.structuredData = schemaData.filter((entry) => {
      const entries = Array.isArray(entry) ? entry : [entry];
      const isOnlyBreadcrumb = entries.length > 0 && entries.every((item) => item?.["@type"] === "BreadcrumbList");
      if (isOnlyBreadcrumb) stats.breadcrumbSchemasReplaced += 1;
      return !isOnlyBreadcrumb;
    });
    if (oldScripts.length || metadataResult.metadata) stats.metadataMoved += metadataResult.alreadyMigrated ? 0 : 1;
    stats.brokenOgOverridesRemoved += normalizeBrokenImages(nextTool.seoMetadata, slug);
    nextTool.updatedAt = nextTool.updatedAt || migrationDate;
    validateMetadata(nextTool, routePath);

    const transformed = transformPage(context, routePath, metadataResult.alreadyMigrated);
    if (transformed.code !== source) stats.wrappersChanged += 1;
    outputs.push({ filePath: pagePath, content: transformed.code });
  } catch (error) {
    errors.push(`${routePath}: ${error.message}`);
  }
}

if (errors.length) {
  console.error(`Metadata migration stopped without writing (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

const nextCatalogText = `${JSON.stringify(updatedCatalog, null, 2)}\n`;
console.log(`${writeMode ? "Applying" : "Dry-run:"} ${catalog.length} tool metadata migrations.`);
console.log(`- Pages with metadata moved to the registry: ${stats.metadataMoved}`);
console.log(`- Page wrappers prepared: ${stats.wrappersChanged}`);
console.log(`- Existing JSON-LD blocks preserved in toolsData.json: ${stats.jsonLdScriptsMoved}`);
console.log(`- Per-page BreadcrumbList blocks replaced by the shared schema: ${stats.breadcrumbSchemasReplaced}`);
console.log(`- Broken /og/<slug>.jpg overrides removed: ${stats.brokenOgOverridesRemoved}`);
console.log(`- Deterministic updatedAt assigned where missing: ${migrationDate}`);

const catalogChanged = nextCatalogText !== fs.readFileSync(TOOLS_FILE, "utf8");
const changedPages = outputs.filter(({ filePath, content }) => content !== fs.readFileSync(filePath, "utf8"));
const catalogStatus = catalogChanged ? (writeMode ? "changed" : "would change") : "already current";
console.log(`- Catalog ${catalogStatus}; ${changedPages.length} page file${changedPages.length === 1 ? "" : "s"} ${writeMode ? "changed" : "would change"}.`);

if (!writeMode) {
  console.log("No files written. Review with git diff after rerunning with --write.");
  process.exit(0);
}

const pendingWrites = [...changedPages, ...(catalogChanged ? [{ filePath: TOOLS_FILE, content: nextCatalogText }] : [])];
for (const item of pendingWrites) {
  const temporaryPath = `${item.filePath}.codemod-tmp`;
  fs.writeFileSync(temporaryPath, item.content, "utf8");
}
for (const item of pendingWrites) {
  const temporaryPath = `${item.filePath}.codemod-tmp`;
  fs.renameSync(temporaryPath, item.filePath);
}
console.log("Migration applied. Run npm run validate:catalog and inspect git diff.");
