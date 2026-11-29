"use client";

import { useMemo, useRef, useState } from "react";
import { Accessibility, AlertTriangle, Check, Clipboard, Download, FileUp, Info, Search, ShieldCheck, SlidersHorizontal, Sparkles } from "lucide-react";
import StudioPage from "./StudioPage";
import { StudioCard, STUDIO_FIELD, STUDIO_LABEL } from "./StudioUI";
import { contrastRatio, parseColor } from "./color-contrast-checker/contrastData";

const SAMPLE = `<!doctype html>
<html>
  <head><title>Sample page</title></head>
  <body>
    <div class="hero">
      <h1>Welcome</h1>
      <img src="hero.jpg">
      <button onclick="openMenu()">☰</button>
      <a>Learn more</a>
      <h3>Details</h3>
      <input type="email" placeholder="Email address">
      <p style="color:#aaa;background-color:#fff">Low contrast sample</p>
    </div>
  </body>
</html>`;
const IMPACT_ORDER = { critical: 0, serious: 1, moderate: 2, minor: 3, review: 4 };
const summaryFor = (element) => {
  if (!element) return "Document";
  const id = element.id ? `#${element.id}` : "";
  const classes = typeof element.className === "string" && element.className.trim() ? `.${element.className.trim().split(/\s+/).slice(0, 2).join(".")}` : "";
  const text = (element.textContent || "").replace(/\s+/g, " ").trim().slice(0, 70);
  return `<${element.tagName.toLowerCase()}${id}${classes}>${text ? ` “${text}”` : ""}`;
};
const hasAccessibleName = (element) => Boolean(element.getAttribute("aria-label")?.trim() || element.getAttribute("aria-labelledby")?.trim() || element.textContent?.trim());
const labelForInput = (input) => {
  const id = input.getAttribute("id");
  return Boolean(input.getAttribute("aria-label")?.trim() || input.getAttribute("aria-labelledby")?.trim() || input.labels?.length || (id && input.ownerDocument.querySelector(`label[for="${CSS.escape(id)}"]`)));
};
const snippet = (element) => element?.outerHTML?.replace(/\s+/g, " ").slice(0, 190) || "";

function scanHtml(source, options) {
  const parsed = new DOMParser().parseFromString(source, "text/html");
  const findings = [];
  const add = (rule, impact, wcag, element, message, fix, category = "Structure") => findings.push({ id: `${rule}-${findings.length}`, rule, impact, wcag, selector: summaryFor(element), snippet: snippet(element), message, fix, category });
  const doc = parsed;
  if (options.structure && !doc.documentElement?.getAttribute("lang")?.trim()) add("page-lang", "serious", "3.1.1 Language of Page", doc.documentElement, "The root html element has no language declared.", "Add the page’s primary language, such as lang=\"en\", to the html element.");
  if (options.structure && !doc.title?.trim()) add("page-title", "serious", "2.4.2 Page Titled", doc.querySelector("head"), "The document does not have a non-empty title.", "Add a concise, descriptive title inside the document head.");
  if (options.structure && !doc.querySelector("main,[role=main]")) add("main-landmark", "moderate", "1.3.1 Info and Relationships", doc.body, "No main landmark was found.", "Use one main element for the page’s primary content.");
  if (options.structure) {
    const h1s = doc.querySelectorAll("h1");
    if (!h1s.length) add("heading-h1", "serious", "2.4.6 Headings and Labels", doc.body, "No level-one heading was found.", "Add a descriptive h1 that identifies the page’s main topic.");
    if (h1s.length > 1) [...h1s].slice(1).forEach((node) => add("heading-multiple-h1", "moderate", "1.3.1 Info and Relationships", node, "More than one h1 was found. Multiple h1 elements can be valid in HTML, so review whether the outline is clear.", "Confirm each top-level heading reflects the page structure; use lower levels for sections.", "Review"));
    let prior = 0;
    [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6")].forEach((heading) => {
      const level = Number(heading.tagName.slice(1));
      if (prior && level > prior + 1) add("heading-order", "moderate", "1.3.1 Info and Relationships", heading, `Heading level jumps from h${prior} to h${level}.`, "Keep heading levels in a logical order without skipping levels.");
      prior = level;
    });
  }
  if (options.images) [...doc.querySelectorAll("img")].forEach((image) => {
    if (!image.hasAttribute("alt")) add("image-alt", "serious", "1.1.1 Non-text Content", image, "Image is missing an alt attribute.", "Add concise alternative text, or alt=\"\" when the image is decorative.", "Images");
    else if (!image.getAttribute("alt")?.trim() && !image.closest("a,button") && image.getAttribute("role") === "img") add("image-empty-alt", "review", "1.1.1 Non-text Content", image, "This image has empty alternative text and an image role.", "Confirm it is decorative; otherwise provide an accessible name.", "Review");
  });
  if (options.controls) {
    [...doc.querySelectorAll("button,[role=button]")].forEach((button) => { if (!hasAccessibleName(button)) add("button-name", "critical", "4.1.2 Name, Role, Value", button, "Button has no discernible accessible name.", "Add visible text, aria-label, or aria-labelledby.", "Controls"); });
    [...doc.querySelectorAll("a")].forEach((anchor) => {
      if (!anchor.hasAttribute("href")) add("link-href", "moderate", "2.4.4 Link Purpose (In Context)", anchor, "Anchor element has no href and may not behave as a link.", "Use a button for an action, or add a valid href for navigation.", "Controls");
      else if (!hasAccessibleName(anchor) && !anchor.querySelector("img[alt],svg[aria-label],svg[title]")) add("link-name", "serious", "2.4.4 Link Purpose (In Context)", anchor, "Link has no discernible accessible name.", "Add descriptive link text or an accessible name to the link.", "Controls");
    });
    [...doc.querySelectorAll("input:not([type=hidden]),select,textarea")].forEach((input) => {
      if (!labelForInput(input)) add("form-label", "serious", "3.3.2 Labels or Instructions", input, "Form control has no associated label or accessible name.", "Associate a label element, aria-label, or aria-labelledby with this control.", "Controls");
    });
  }
  if (options.structure) {
    const ids = new Map();
    [...doc.querySelectorAll("[id]")].forEach((element) => { const id = element.id; if (ids.has(id)) add("duplicate-id", "moderate", "4.1.2 Name, Role, Value", element, `The id “${id}” occurs more than once.`, "Give each id a unique value so labels and references resolve to one element."); else ids.set(id, element); });
    [...doc.querySelectorAll("[tabindex]")].forEach((element) => { if (Number(element.getAttribute("tabindex")) > 0) add("positive-tabindex", "moderate", "2.4.3 Focus Order", element, "Positive tabindex changes the natural keyboard sequence.", "Prefer native DOM order and tabindex=\"0\" or tabindex=\"-1\" where needed.", "Keyboard"); });
    [...doc.querySelectorAll("table")].forEach((table) => { if (!table.querySelector("th") && !table.querySelector("caption")) add("table-headers", "moderate", "1.3.1 Info and Relationships", table, "Table has no header cells or caption.", "Add appropriate th cells and, when useful, a caption.", "Structure"); });
    [...doc.querySelectorAll('[aria-hidden="true"]')].forEach((hidden) => { if (hidden.querySelector("a[href],button,input:not([type=hidden]),select,textarea,[tabindex]:not([tabindex='-1'])")) add("aria-hidden-focus", "serious", "4.1.2 Name, Role, Value", hidden, "aria-hidden=true contains an element that may still receive keyboard focus.", "Remove hidden content from the tab order or avoid hiding a focusable subtree.", "Keyboard"); });
  }
  if (options.contrast) [...doc.querySelectorAll("[style]")].forEach((element) => {
    const style = element.style;
    if (!style.color || !style.backgroundColor || style.backgroundImage && style.backgroundImage !== "none") return;
    const foreground = parseColor(style.color); const background = parseColor(style.backgroundColor);
    if (!foreground || !background || foreground.a < 1 || background.a < 1) return;
    const ratio = contrastRatio(foreground, background);
    const largeText = (parseFloat(style.fontSize) >= 24 || parseFloat(style.fontSize) >= 18.67 && /bold|[6-9]00/.test(style.fontWeight));
    const threshold = largeText ? 3 : 4.5;
    if (ratio < threshold) add("inline-contrast", "serious", "1.4.3 Contrast (Minimum)", element, `Explicit inline colors have a ${ratio.toFixed(2)}:1 contrast ratio; this is below the ${threshold}:1 AA text threshold.`, "Adjust foreground or background colors, then verify the rendered text size and actual composited background.", "Contrast");
  });
  return findings.sort((a, b) => IMPACT_ORDER[a.impact] - IMPACT_ORDER[b.impact]);
}

function downloadText(name, text, type = "text/plain") { const blob = new Blob([text], { type }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url); }

export default function AccessibilityAuditAssistant() {
  const [source, setSource] = useState(SAMPLE);
  const [findings, setFindings] = useState(null);
  const [sourceName, setSourceName] = useState("Sample HTML");
  const [filter, setFilter] = useState("all");
  const [wcag, setWcag] = useState("2.2");
  const [options, setOptions] = useState({ structure: true, images: true, controls: true, contrast: true });
  const [error, setError] = useState("");
  const fileRef = useRef(null);
  const visible = useMemo(() => (findings || []).filter((finding) => filter === "all" || finding.impact === filter), [findings, filter]);
  const counts = useMemo(() => (findings || []).reduce((acc, item) => { acc[item.impact] = (acc[item.impact] || 0) + 1; return acc; }, {}), [findings]);
  const runAudit = () => {
    if (!source.trim()) { setError("Paste or upload an HTML document to scan."); return; }
    if (source.length > 1_500_000) { setError("This file is larger than the 1.5 MB scan limit. Use a smaller HTML file."); return; }
    try { setError(""); setFindings(scanHtml(source, options)); } catch { setError("This HTML could not be parsed. Check the pasted markup and try again."); }
  };
  const loadFile = async (file) => { if (!file) return; if (file.size > 1_500_000) { setError("This file is larger than the 1.5 MB scan limit."); return; } if (!/\.html?$/i.test(file.name) && !["text/html", "text/plain"].includes(file.type)) { setError("Choose an .html or .htm file."); return; } try { setSource(await file.text()); setSourceName(file.name); setFindings(null); setError(""); } catch { setError("The selected file could not be read."); } };
  const markdown = (items) => `# Accessibility audit\n\nSource: ${sourceName}\nGuidance selected: WCAG ${wcag}\nFindings: ${items.length}\n\n${items.length ? items.map((item) => `## ${item.impact.toUpperCase()} · ${item.message}\n\n- Rule: ${item.rule}\n- WCAG reference: ${item.wcag}\n- Element: \`${item.selector}\`\n- Suggested fix: ${item.fix}\n`).join("\n") : "No automated findings. Manual keyboard, screen reader, responsive zoom, and interaction checks are still recommended."}`;
  const copyReport = async () => { try { await navigator.clipboard.writeText(markdown(visible)); } catch { setError("Could not copy the report. Your browser may block clipboard access."); } };
  const reset = () => { setSource(""); setFindings(null); setSourceName("Pasted HTML"); setError(""); };
  const impactStyle = { critical: "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200", serious: "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900 dark:bg-orange-950/30 dark:text-orange-200", moderate: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200", minor: "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300", review: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-200" };
  return <StudioPage title="Accessibility Audit Assistant" description="Run a privacy-friendly static scan on pasted or uploaded HTML. Find common structure, image, form, keyboard, and inline color-contrast issues with WCAG references and practical fix guidance." category="Developer" href="/tools/accessibility-audit-assistant" icon={Accessibility} badge="Inclusive Design">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Automated checks", "Common patterns"], ["Processing", "This browser"], ["Selected guidance", `WCAG ${wcag}`], ["Current findings", findings ? String(findings.length) : "Not scanned"]].map(([label, value]) => <StudioCard key={label} className="p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{value}</p></StudioCard>)}</div>
    <div className="grid gap-5 xl:grid-cols-[minmax(350px,.95fr)_minmax(0,1.05fr)]">
      <div className="space-y-5"><StudioCard className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800"><div><h2 className="font-bold text-slate-900 dark:text-white">HTML source</h2><p className="mt-1 text-xs text-slate-500">{sourceName} · {source.length.toLocaleString()} characters</p></div><div className="flex gap-2"><button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"><FileUp className="h-4 w-4" />Upload</button><input ref={fileRef} type="file" accept=".html,.htm,text/html" className="hidden" onChange={(event) => loadFile(event.target.files?.[0])} /><button onClick={() => { setSource(SAMPLE); setSourceName("Sample HTML"); setFindings(null); setError(""); }} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">Load sample</button></div></div><label className="sr-only" htmlFor="audit-html">Paste HTML to scan</label><textarea id="audit-html" value={source} onChange={(event) => { setSource(event.target.value); setFindings(null); }} spellCheck="false" className="min-h-[380px] w-full resize-y border-0 bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-200 outline-none placeholder:text-slate-500" placeholder="Paste the page’s HTML source here. The markup is parsed locally and never inserted into the page." /><div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 dark:border-slate-800"><span className="text-xs text-slate-500">Scripts are parsed as text and never executed.</span><button onClick={reset} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">Clear source</button></div></StudioCard>
      <StudioCard className="p-5"><div className="flex items-center gap-3"><span className="rounded-xl bg-purple-100 p-2.5 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><SlidersHorizontal className="h-5 w-5" /></span><div><h2 className="font-bold text-slate-900 dark:text-white">Audit configuration</h2><p className="mt-1 text-xs text-slate-500">Choose the static rules to apply</p></div></div><div className="mt-5"><label htmlFor="wcag-version" className={STUDIO_LABEL}>Guidance reference</label><select id="wcag-version" className={STUDIO_FIELD} value={wcag} onChange={(event) => setWcag(event.target.value)}><option value="2.2">WCAG 2.2 · AA reference</option><option value="2.1">WCAG 2.1 · AA reference</option><option value="2.0">WCAG 2.0 · AA reference</option></select><p className="mt-1 text-xs leading-5 text-slate-500">The rules cite criteria shared by the selected editions where applicable. This setting labels the report; it does not test every criterion.</p></div><div className="mt-5 space-y-2">{[["structure", "Document structure", "Language, title, landmarks, headings, IDs and tables"], ["images", "Images", "Missing or potentially empty alternative text"], ["controls", "Links and form controls", "Names, destinations and label associations"], ["contrast", "Inline text contrast", "Only explicit foreground/background inline styles"]].map(([key, label, detail]) => <label key={key} className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"><input type="checkbox" className="mt-1 accent-purple-700" checked={options[key]} onChange={(event) => setOptions((old) => ({ ...old, [key]: event.target.checked }))} /><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</span><span className="mt-0.5 block text-xs leading-5 text-slate-500">{detail}</span></span></label>)}</div><button onClick={runAudit} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-purple-800"><Search className="h-4 w-4" />Run accessibility scan</button>{error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{error}</p>}<div className="mt-5 rounded-xl bg-indigo-50 p-3 text-xs leading-5 text-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-200"><Info className="mr-1 inline h-3.5 w-3.5" />Static checks cannot see computed styles, external CSS, canvas content, application state, or actual keyboard/screen-reader behavior.</div></StudioCard></div>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(300px,.68fr)]"><StudioCard className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800"><div><h2 className="font-bold text-slate-900 dark:text-white">Audit results</h2><p className="mt-1 text-xs text-slate-500">{findings === null ? "Run a scan to inspect findings" : findings.length ? `${visible.length} shown · ${findings.length} total` : "No automated findings returned"}</p></div>{findings !== null && <div className="flex flex-wrap gap-2"><select aria-label="Filter findings" value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"><option value="all">All impacts</option>{Object.keys(IMPACT_ORDER).map((impact) => <option key={impact} value={impact}>{impact[0].toUpperCase() + impact.slice(1)} ({counts[impact] || 0})</option>)}</select><button aria-label="Copy audit report as Markdown" onClick={copyReport} className="rounded-lg border border-slate-200 px-2.5 py-2 text-slate-600 dark:border-slate-700 dark:text-slate-300"><Clipboard className="h-4 w-4" /></button><button aria-label="Download audit report as Markdown" onClick={() => downloadText("accessibility-audit.md", markdown(findings), "text/markdown")} className="rounded-lg border border-slate-200 px-2.5 py-2 text-slate-600 dark:border-slate-700 dark:text-slate-300"><Download className="h-4 w-4" /></button></div>}</div><div className="max-h-[640px] space-y-3 overflow-auto p-4">{findings === null ? <div className="flex min-h-48 flex-col items-center justify-center text-center"><Accessibility className="h-8 w-8 text-purple-400" /><p className="mt-3 font-semibold text-slate-800 dark:text-slate-200">Your findings will appear here</p><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">The starter example contains several common issues. Run a scan to see the output format.</p></div> : findings.length === 0 ? <div className="rounded-2xl bg-emerald-50 p-5 text-center dark:bg-emerald-950/20"><ShieldCheck className="mx-auto h-8 w-8 text-emerald-600" /><p className="mt-2 font-bold text-emerald-800 dark:text-emerald-200">No automated findings</p><p className="mt-1 text-xs leading-5 text-emerald-700 dark:text-emerald-300">Manual testing is still needed to assess the full experience.</p></div> : visible.length === 0 ? <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-950">No findings match this impact filter.</p> : visible.map((finding) => <details key={finding.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><summary className="flex cursor-pointer list-none items-start justify-between gap-3"><span><span className={`inline-flex rounded-md border px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider ${impactStyle[finding.impact]}`}>{finding.impact}</span><span className="mt-2 block text-sm font-bold text-slate-900 dark:text-white">{finding.message}</span></span><span className="mt-1 shrink-0 text-slate-400"><AlertTriangle className="h-4 w-4" /></span></summary><div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs leading-5 dark:border-slate-800"><p className="text-slate-600 dark:text-slate-300"><strong>Element:</strong> <code>{finding.selector}</code></p>{finding.snippet && <pre className="overflow-auto rounded-lg bg-slate-950 p-2 text-[11px] leading-5 text-slate-300"><code>{finding.snippet}</code></pre>}<p className="text-slate-600 dark:text-slate-300"><strong>Suggested fix:</strong> {finding.fix}</p><p className="font-semibold text-purple-700 dark:text-purple-300">WCAG {wcag} · {finding.wcag}</p></div></details>)}</div></StudioCard><div className="space-y-5"><StudioCard className="p-5"><div className="flex items-start gap-3"><span className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"><Sparkles className="h-5 w-5" /></span><div><h2 className="font-bold text-slate-900 dark:text-white">Manual review checklist</h2><p className="mt-1 text-xs text-slate-500">Important accessibility checks that need interaction or context</p></div></div><ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">{["Navigate the full page with a keyboard; confirm focus is visible and follows a sensible order.", "Test forms, dialogs, menus and dynamic updates with a screen reader.", "Zoom to 200% and reflow the content at a narrow viewport.", "Review meaningful alternative text and link labels in context.", "Check computed colors, focus indicators, states and non-text contrast."].map((item) => <li key={item} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /><span className="text-xs leading-5">{item}</span></li>)}</ul></StudioCard><StudioCard className="p-5"><div className="flex items-start gap-3"><Info className="h-5 w-5 shrink-0 text-blue-600" /><div><h2 className="font-bold text-slate-900 dark:text-white">What this assistant checks</h2><p className="mt-2 text-xs leading-5 text-slate-500">It parses the supplied markup locally and reports likely issues. It does not load or execute the page, fetch linked stylesheets, inspect an active website, or certify WCAG conformance. No HTML is uploaded.</p><a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noreferrer" className="mt-3 inline-flex text-xs font-semibold text-purple-700 hover:underline dark:text-purple-300">Read WCAG 2.2 <span aria-hidden="true" className="ml-1">↗</span></a></div></div></StudioCard></div></div>
    </div>
  </StudioPage>;
}
