"use client";

import { useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";
import { Download, FileText, LoaderCircle, Printer, ShieldCheck, Sparkles, Upload } from "lucide-react";
import StudioPage from "./StudioPage";
import { GeoSelect, GeoToggle } from "./geo-physics/GeoPhysicsFields";
import { StudioCard, StudioStat } from "./StudioUI";

const SAMPLE = `# Project notes\n\nA polished document starts with clear structure. **Markdown to PDF** keeps your writing readable and portable.\n\n## Highlights\n\n- GitHub Flavored Markdown support\n- Tables, task lists, links, and code blocks\n- Local rendering in your browser\n\n| Feature | Included |\n| --- | :---: |\n| Syntax highlighting | Yes |\n| Page numbers | Optional |\n| Private processing | Always |\n\n### Example code\n\n\`\`\`js\nconst message = "Hello, PDF";\nconsole.log(message);\n\`\`\`\n\n> Tip: Adjust the page size, type scale, and margins before you export.\n\n- [x] Write in Markdown\n- [ ] Review the PDF\n`;

const THEMES = {
  paper: { label: "Clean paper", background: "#ffffff", text: "#1e293b", muted: "#64748b", accent: "#6d28d9", border: "#dbe2ea" },
  warm: { label: "Warm editorial", background: "#fffdf7", text: "#342d26", muted: "#74685c", accent: "#9a5b27", border: "#e7ddcd" },
  slate: { label: "Slate report", background: "#f8fafc", text: "#1e293b", muted: "#64748b", accent: "#334155", border: "#cbd5e1" },
};
const PAGE_FORMATS = [["a4", "A4"], ["letter", "US Letter"], ["legal", "US Legal"], ["a5", "A5"]];
const PAGE_MARGINS = [["12", "Compact · 12 mm"], ["16", "Balanced · 16 mm"], ["22", "Roomy · 22 mm"], ["28", "Wide · 28 mm"]];
const safeFileName = (value) => (value || "markdown-document").replace(/[^a-z0-9-_]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 90) || "markdown-document";

export default function MarkdownToPDF() {
  const [markdown, setMarkdown] = useState(SAMPLE);
  const [title, setTitle] = useState("Project notes");
  const [author, setAuthor] = useState("");
  const [format, setFormat] = useState("a4");
  const [orientation, setOrientation] = useState("portrait");
  const [margin, setMargin] = useState("16");
  const [fontFamily, setFontFamily] = useState("Arial, Helvetica, sans-serif");
  const [fontSize, setFontSize] = useState("11");
  const [lineHeight, setLineHeight] = useState("1.65");
  const [theme, setTheme] = useState("paper");
  const [pageNumbers, setPageNumbers] = useState(true);
  const [showDate, setShowDate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [progressMessage, setProgressMessage] = useState("");
  const fileRef = useRef(null);
  const contentRef = useRef(null);
  const palette = THEMES[theme] || THEMES.paper;
  const words = useMemo(() => markdown.trim() ? markdown.trim().split(/\s+/).length : 0, [markdown]);
  const blocks = useMemo(() => (markdown.match(/^\s*(?:#{1,6}\s|[-*+]\s|\d+\.\s|>\s|```|\|)/gm) || []).length, [markdown]);
  const readingTime = words ? Math.max(1, Math.ceil(words / 220)) : 0;

  const handleFile = async (file) => {
    if (!file) return;
    if (!/\.(md|markdown|mdown|txt)$/i.test(file.name) && !file.type.startsWith("text/")) { setError("Choose a Markdown or plain-text file."); return; }
    if (file.size > 2 * 1024 * 1024) { setError("This file is larger than 2 MB. Use a smaller Markdown document for a responsive preview."); return; }
    try {
      setMarkdown(await file.text()); setFileName(file.name); setTitle(file.name.replace(/\.(md|markdown|mdown|txt)$/i, "").replace(/[-_]+/g, " ")); setError("");
    } catch { setError("That Markdown file could not be read."); }
  };

  const exportPdf = async () => {
    if (!contentRef.current || !markdown.trim() || busy) return;
    setBusy(true); setError(""); setProgressMessage("Preparing the page layout…");
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation, unit: "mm", format, compress: true });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const gutter = Number(margin) || 16;
      const pdfTitle = title.trim() || "Markdown document";
      doc.setProperties({ title: pdfTitle, author: author.trim() || "", subject: "Markdown document", creator: "ToolsTrek Markdown to PDF" });
      setProgressMessage("Rendering GFM content and syntax highlighting…");
      const hasFooter = pageNumbers || showDate;
      await doc.html(contentRef.current, {
        x: 0,
        y: 0,
        width: pageWidth - gutter * 2,
        windowWidth: Math.max(contentRef.current.scrollWidth, 640),
        margin: [gutter, gutter, gutter + (hasFooter ? 9 : 0), gutter],
        autoPaging: "text",
        html2canvas: { scale: 1, useCORS: false, allowTaint: false, backgroundColor: palette.background, logging: false, imageTimeout: 0 },
      });
      if (hasFooter) {
        const totalPages = doc.internal.getNumberOfPages();
        for (let page = 1; page <= totalPages; page += 1) {
          doc.setPage(page); doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(105, 116, 130);
          const footer = [pageNumbers ? `${page} / ${totalPages}` : "", showDate ? new Date().toLocaleDateString() : ""].filter(Boolean).join(" · ");
          doc.text(footer, pageWidth - gutter, pageHeight - gutter / 2, { align: "right" });
        }
      }
      setProgressMessage("Saving your PDF…");
      doc.save(`${safeFileName(title || fileName || "markdown-document")}.pdf`);
    } catch (exportError) {
      setError(exportError?.message || "PDF export failed. Try a shorter document or a different page layout.");
    } finally { setBusy(false); setProgressMessage(""); }
  };

  return <StudioPage title="Markdown to PDF" description="Turn Markdown into a clean, paginated PDF with GitHub Flavored Markdown, syntax-highlighted code, page layout controls, and private in-browser rendering." category="PDF" href="/tools/markdown-to-pdf" icon={FileText} badge="Document Publishing Studio">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StudioStat label="Words" value={words.toLocaleString()} icon={FileText} /><StudioStat label="Estimated reading" value={`${readingTime} min`} icon={Printer} /><StudioStat label="Markdown blocks" value={blocks.toLocaleString()} icon={Sparkles} /><StudioStat label="Export format" value={`${format.toUpperCase()} · ${orientation}`} icon={Download} /></div>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(290px,.68fr)_minmax(0,1.32fr)]">
      <div className="space-y-5">
        <StudioCard className="p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="font-bold text-slate-900 dark:text-white">Document content</h2><p className="mt-1 text-xs text-slate-500">Write, paste, or load a Markdown file.</p></div><button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-purple-300 dark:border-slate-700 dark:text-slate-300"><Upload className="h-3.5 w-3.5" />Import .md</button><input ref={fileRef} type="file" accept=".md,.markdown,.mdown,.txt,text/markdown,text/plain" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; handleFile(file); }} /></div>{fileName && <p className="mt-3 truncate rounded-lg bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 dark:bg-purple-950/30 dark:text-purple-300">{fileName}</p>}<label className="mt-4 block"><span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Document title</span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={140} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" /></label><label className="mt-3 block"><span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Author / byline <span className="font-normal normal-case">· PDF metadata</span></span><input value={author} onChange={(event) => setAuthor(event.target.value)} maxLength={120} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" /></label><textarea value={markdown} onChange={(event) => setMarkdown(event.target.value)} spellCheck="false" aria-label="Markdown source" placeholder="Write Markdown here…" className="mt-4 min-h-[480px] w-full resize-y rounded-2xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-slate-700" /><div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500"><span>{markdown.length.toLocaleString()} characters · {words.toLocaleString()} words</span><button type="button" onClick={() => { setMarkdown(""); setFileName(""); }} className="font-bold text-slate-500 hover:text-rose-600">Clear text</button></div></StudioCard>
        <StudioCard className="p-5"><div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-purple-600" /><h2 className="font-bold text-slate-900 dark:text-white">PDF layout & typography</h2></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><GeoSelect id="mdpdf-format" label="Paper size" value={format} onChange={setFormat} options={PAGE_FORMATS} /><GeoSelect id="mdpdf-orientation" label="Orientation" value={orientation} onChange={setOrientation} options={[["portrait", "Portrait"], ["landscape", "Landscape"]]} /><GeoSelect id="mdpdf-margin" label="Page margins" value={margin} onChange={setMargin} options={PAGE_MARGINS} /><GeoSelect id="mdpdf-theme" label="Document theme" value={theme} onChange={setTheme} options={Object.entries(THEMES).map(([key, value]) => [key, value.label])} /><GeoSelect id="mdpdf-font" label="Body typeface" value={fontFamily} onChange={setFontFamily} options={[["Arial, Helvetica, sans-serif", "Modern sans serif"], ["Georgia, 'Times New Roman', serif", "Editorial serif"], ["'Courier New', monospace", "Monospace"], ["Verdana, Arial, sans-serif", "Wide sans serif"]]} /><GeoSelect id="mdpdf-font-size" label="Body font size" value={fontSize} onChange={setFontSize} options={[["9", "Compact · 9 pt"], ["10", "Readable · 10 pt"], ["11", "Standard · 11 pt"], ["12", "Comfort · 12 pt"], ["13", "Large · 13 pt"]]} /><GeoSelect id="mdpdf-line-height" label="Line spacing" value={lineHeight} onChange={setLineHeight} options={[["1.45", "Tight"], ["1.65", "Balanced"], ["1.85", "Open"], ["2", "Extra open"]]} /></div><div className="mt-3 space-y-2"><GeoToggle checked={pageNumbers} onChange={setPageNumbers} label="Add page numbers" description="Place a discreet page count in the bottom margin." /><GeoToggle checked={showDate} onChange={setShowDate} label="Include export date in footer" description="Add the local date beside the page number." /></div><button type="button" onClick={exportPdf} disabled={!markdown.trim() || busy} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}{busy ? progressMessage || "Building PDF…" : "Export polished PDF"}</button>{error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs leading-5 text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{error}</p>}<p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />Conversion runs locally in your browser. Markdown HTML is not executed, and remote images are shown as placeholders instead of being fetched.</p></StudioCard>
      </div>
      <StudioCard className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 dark:border-slate-800 sm:p-5"><div><h2 className="font-bold text-slate-900 dark:text-white">Live document preview</h2><p className="mt-1 text-xs text-slate-500">GitHub Flavored Markdown with highlighted code and print-aware pagination</p></div><span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">{THEMES[theme].label}</span></div><div className="max-h-[980px] overflow-auto bg-slate-100 p-3 dark:bg-slate-950 sm:p-6"><article ref={contentRef} className="md-pdf-sheet mx-auto min-h-[900px] max-w-[820px] px-6 py-8 shadow-lg sm:px-10 sm:py-12" style={{ backgroundColor: palette.background, color: palette.text, fontFamily, fontSize: `${fontSize}pt`, lineHeight }}><header className="mb-8 border-b pb-5" style={{ borderColor: palette.border }}><p className="mb-2 text-[9px] font-bold uppercase tracking-[.18em]" style={{ color: palette.accent }}>ToolsTrek · Markdown document</p><h1 className="!mb-2 !mt-0 !border-0 !text-3xl !font-extrabold" style={{ color: palette.text }}>{title.trim() || "Untitled document"}</h1><div className="flex flex-wrap gap-3 text-xs" style={{ color: palette.muted }}>{author.trim() && <span>{author}</span>}{showDate && <span>{new Date().toLocaleDateString()}</span>}</div></header><div className="md-pdf-content"><ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={{ img: ({ alt }) => <span className="md-image-placeholder">[Image: {alt || "Markdown image"}]</span>, input: ({ checked }) => <span className="md-task-marker">{checked ? "☑" : "☐"}</span> }}>{markdown}</ReactMarkdown></div></article></div><div className="border-t border-slate-100 p-4 text-xs leading-5 text-slate-500 dark:border-slate-800"><ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-emerald-600" />Export preserves document text and vector-based page layout; external image URLs are intentionally not fetched.</div></StudioCard>
    </div>
    <style>{`.md-pdf-content{color:inherit}.md-pdf-content h1,.md-pdf-content h2,.md-pdf-content h3,.md-pdf-content h4{font-weight:750;line-height:1.25;margin:1.55em 0 .55em}.md-pdf-content h1{font-size:1.8em}.md-pdf-content h2{font-size:1.45em;border-bottom:1px solid ${palette.border};padding-bottom:.35em}.md-pdf-content h3{font-size:1.2em}.md-pdf-content p{margin:.75em 0}.md-pdf-content a{color:${palette.accent};text-decoration:underline;text-underline-offset:2px;overflow-wrap:anywhere}.md-pdf-content ul,.md-pdf-content ol{padding-left:1.7em;margin:.65em 0}.md-pdf-content li{margin:.25em 0;padding-left:.15em}.md-pdf-content blockquote{margin:1em 0;padding:.2em 1em;border-left:3px solid ${palette.accent};color:${palette.muted};background:${theme === "warm" ? "#fbf4e8" : "#f5f3ff"}}.md-pdf-content pre{white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid ${palette.border};border-radius:9px;padding:1em;background:#f6f8fa;font-size:.84em;line-height:1.55}.md-pdf-content pre code{white-space:pre-wrap}.md-pdf-content :not(pre)>code{font-family:'Courier New',monospace;background:#f1f5f9;padding:.13em .35em;border-radius:4px;font-size:.86em}.md-pdf-content table{border-collapse:collapse;width:100%;margin:1em 0;font-size:.9em}.md-pdf-content th,.md-pdf-content td{border:1px solid ${palette.border};padding:.5em .65em;text-align:left;vertical-align:top}.md-pdf-content th{background:${theme === "warm" ? "#f3eadb" : "#f1f5f9"};font-weight:700}.md-pdf-content hr{border:0;border-top:1px solid ${palette.border};margin:1.5em 0}.md-pdf-content img{max-width:100%}.md-image-placeholder{display:block;border:1px dashed ${palette.border};border-radius:7px;padding:.8em;color:${palette.muted};font-size:.8em}.md-task-marker{font-family:Arial,sans-serif;margin-right:.35em}.md-pdf-content .hljs{background:transparent;color:#1f2937}.md-pdf-content .hljs-comment,.md-pdf-content .hljs-quote{color:#64748b}.md-pdf-content .hljs-keyword,.md-pdf-content .hljs-selector-tag,.md-pdf-content .hljs-literal{color:#7c3aed}.md-pdf-content .hljs-string,.md-pdf-content .hljs-title,.md-pdf-content .hljs-section{color:#047857}.md-pdf-content .hljs-number,.md-pdf-content .hljs-symbol{color:#b45309}.md-pdf-content .hljs-built_in,.md-pdf-content .hljs-type{color:#0369a1}`}</style>
  </StudioPage>;
}
