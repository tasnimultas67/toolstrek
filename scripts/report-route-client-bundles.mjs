import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const htmlRoot = path.resolve(".next/server/app/tools");
const staticRoot = path.resolve(".next/static");
const routes = [];
const sizeByAsset = new Map();

for (const filename of fs.readdirSync(htmlRoot).filter((name) => name.endsWith(".html"))) {
  const html = fs.readFileSync(path.join(htmlRoot, filename), "utf8");
  const assets = new Map();
  const scriptPattern = /<script\b[^>]*\bsrc=["']([^"']+\.js(?:\?[^"']*)?)["'][^>]*>/gu;

  for (const [, source] of html.matchAll(scriptPattern)) {
    const pathname = new URL(source, "http://localhost").pathname;
    if (!pathname.startsWith("/_next/static/")) continue;
    const assetPath = path.join(staticRoot, pathname.slice("/_next/static/".length));
    if (!fs.existsSync(assetPath)) continue;
    if (!sizeByAsset.has(pathname)) {
      const data = fs.readFileSync(assetPath);
      sizeByAsset.set(pathname, { raw: data.length, gzip: gzipSync(data).length });
    }
    assets.set(pathname, sizeByAsset.get(pathname));
  }

  const chunks = [...assets.entries()]
    .map(([name, sizes]) => ({ name: name.split("/").at(-1), ...sizes }))
    .sort((a, b) => b.gzip - a.gzip);
  routes.push({
    route: `/tools/${filename.slice(0, -".html".length)}`,
    raw: chunks.reduce((sum, chunk) => sum + chunk.raw, 0),
    gzip: chunks.reduce((sum, chunk) => sum + chunk.gzip, 0),
    chunks,
  });
}

routes.sort((a, b) => b.gzip - a.gzip);
const selected = new Set(process.argv.slice(2));
const reportRoutes = selected.size
  ? routes.filter((route) => selected.has(route.route))
  : routes.slice(0, 12);
console.log(`Routes scanned: ${routes.length}`);
console.log(selected.size ? "Selected routes:" : "Top 12 routes by initial HTML JavaScript (gzip estimate):");
for (const route of reportRoutes) {
  const chunks = route.chunks.slice(0, 3)
    .map((chunk) => `${chunk.name} ${Math.ceil(chunk.raw / 1024)}KB/${Math.ceil(chunk.gzip / 1024)}KB gzip`)
    .join("; ");
  console.log(`${route.route} total ${Math.ceil(route.raw / 1024)}KB/${Math.ceil(route.gzip / 1024)}KB gzip | ${chunks}`);
}
