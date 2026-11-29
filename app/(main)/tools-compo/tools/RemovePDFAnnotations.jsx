"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Check, Download, FileText, MessageSquareOff, ShieldCheck, Trash2 } from "lucide-react";
import StudioPage from "./StudioPage";
import { GeoToggle } from "./geo-physics/GeoPhysicsFields";
import { StudioCard, StudioStat } from "./StudioUI";

const GROUPS = [
  { key: "comments", label: "Comments & notes", help: "Text notes, popups, and free-text comments.", types: ["Text", "Popup", "FreeText"] },
  { key: "markup", label: "Highlights & markup", help: "Highlights, underlines, strikeouts, squiggles, and pending redaction marks.", types: ["Highlight", "Underline", "StrikeOut", "Squiggly", "Redact"] },
  { key: "drawings", label: "Drawing annotations", help: "Ink, lines, shapes, polygons, and carets.", types: ["Ink", "Line", "Square", "Circle", "Polygon", "PolyLine", "Caret"] },
  { key: "stamps", label: "Stamps & attachments", help: "Rubber stamps and embedded-file or media annotation markers.", types: ["Stamp", "FileAttachment", "Sound", "Movie", "Screen", "3D"] },
  { key: "links", label: "Link annotations", help: "Clickable page links. Off by default so navigation is preserved.", types: ["Link"] },
  { key: "other", label: "Other annotation types", help: "Any non-widget annotation subtype not listed above.", types: [] },
];
const INITIAL_OPTIONS = { comments: true, markup: true, drawings: true, stamps: true, links: false, other: false };
const isPdf = (file) => file && (file.type === "application/pdf" || /\.pdf$/i.test(file.name));
const classify = (type) => GROUPS.find((group) => group.types.includes(type))?.key || (type === "Widget" ? "widgets" : "other");
const formatBytes = (size) => size < 1024 * 1024 ? `${(size / 1024).toFixed(0)} KB` : `${(size / 1048576).toFixed(2)} MB`;
const parsePages = (input, max) => {
  const value = input.trim().toLowerCase();
  if (!value || value === "all") return Array.from({ length: max }, (_, index) => index);
  const pages = new Set();
  for (const token of value.split(/[;,]/).map((item) => item.trim()).filter(Boolean)) {
    const range = token.match(/^(\d+)\s*[-–]\s*(\d+)$/);
    if (range) { const start = Number(range[1]); const end = Number(range[2]); if (start < 1 || end < start || end > max) throw new Error(`Page range “${token}” is outside 1–${max}.`); for (let page = start; page <= end; page += 1) pages.add(page - 1); }
    else if (/^\d+$/.test(token)) { const page = Number(token); if (page < 1 || page > max) throw new Error(`Page ${page} is outside 1–${max}.`); pages.add(page - 1); }
    else throw new Error(`“${token}” is not a page number or range.`);
  }
  if (!pages.size) throw new Error("Enter at least one page number, or leave this field as all pages.");
  return [...pages].sort((a, b) => a - b);
};
async function readAnnotationSummary(bytes) {
  const { PDFDocument, PDFDict, PDFName } = await import("pdf-lib");
  const doc = await PDFDocument.load(bytes);
  const counts = Object.fromEntries(GROUPS.map((group) => [group.key, 0]));
  const types = {};
  const pages = doc.getPages().map((page, index) => {
    const array = page.node.Annots();
    const pageTypes = {};
    if (array) for (let item = 0; item < array.size(); item += 1) {
      const dictionary = array.lookupMaybe(item, PDFDict);
      const type = dictionary?.get(PDFName.of("Subtype"))?.toString()?.replace(/^\//, "") || "Unknown";
      const group = classify(type);
      counts[group] = (counts[group] || 0) + 1;
      types[type] = (types[type] || 0) + 1;
      pageTypes[type] = (pageTypes[type] || 0) + 1;
    }
    return { page: index + 1, types: pageTypes, total: Object.values(pageTypes).reduce((sum, count) => sum + count, 0) };
  });
  return { pageCount: pages.length, pages, counts, types, total: Object.values(counts).reduce((sum, count) => sum + count, 0) };
}
function downloadPdf(bytes, name) {
  const blob = new Blob([bytes], { type: "application/pdf" }); const url = URL.createObjectURL(blob); const link = document.createElement("a");
  link.href = url; link.download = name; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function RemovePDFAnnotations() {
  const [file, setFile] = useState(null);
  const [bytes, setBytes] = useState(null);
  const [summary, setSummary] = useState(null);
  const [options, setOptions] = useState(INITIAL_OPTIONS);
  const [pageSelection, setPageSelection] = useState("all");
  const [outputName, setOutputName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [inputKey, setInputKey] = useState(0);
  const enabledGroups = useMemo(() => Object.keys(options).filter((key) => options[key]), [options]);
  const selectedPages = useMemo(() => {
    if (!summary) return [];
    try { return parsePages(pageSelection, summary.pageCount); } catch { return null; }
  }, [summary, pageSelection]);
  const pageSelectionError = summary && selectedPages === null ? "Enter all pages or a valid page number/range within this document." : "";
  const selectedAnnotationCount = summary && selectedPages ? selectedPages.reduce((sum, pageIndex) => sum + GROUPS.filter((group) => options[group.key]).reduce((count, group) => count + Object.entries(summary.pages[pageIndex]?.types || {}).filter(([type]) => classify(type) === group.key).reduce((subtotal, [, value]) => subtotal + value, 0), 0), 0) : 0;

  const loadFile = async (nextFile) => {
    if (!nextFile) return;
    if (!isPdf(nextFile)) { setError("Choose a PDF file. Other formats are not supported."); return; }
    if (nextFile.size > 120 * 1024 * 1024) { setError("This file exceeds 120 MB. Choose a smaller PDF for local processing."); return; }
    setBusy(true); setError(""); setResult(null); setSummary(null); setFile(nextFile); setOutputName(nextFile.name.replace(/\.pdf$/i, "") + "-annotations-removed.pdf");
    try { const data = new Uint8Array(await nextFile.arrayBuffer()); const nextSummary = await readAnnotationSummary(data); setBytes(data); setSummary(nextSummary); }
    catch (loadError) { setBytes(null); setError(/encrypt|password/i.test(loadError?.message || "") ? "This PDF is encrypted. Use Remove PDF Restrictions first, then upload its unlocked output." : loadError?.message || "The annotations in this PDF could not be read."); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    if (!bytes || !summary || busy) return;
    setBusy(true); setError(""); setResult(null);
    try {
      const { PDFDocument, PDFDict, PDFName, PDFRef } = await import("pdf-lib");
      const doc = await PDFDocument.load(bytes);
      const pageIndexes = parsePages(pageSelection, doc.getPageCount());
      const selectedPages = new Set(pageIndexes);
      let removed = 0;
      for (const pageIndex of pageIndexes) {
        const page = doc.getPage(pageIndex); const annotations = page.node.Annots();
        if (!annotations) continue;
        for (let index = annotations.size() - 1; index >= 0; index -= 1) {
          const dictionary = annotations.lookupMaybe(index, PDFDict);
          const type = dictionary?.get(PDFName.of("Subtype"))?.toString()?.replace(/^\//, "") || "Unknown";
          const group = classify(type);
          if (group === "widgets" || !enabledGroups.includes(group)) continue;
          const reference = annotations.get(index);
          annotations.remove(index);
          if (reference instanceof PDFRef) doc.context.delete(reference);
          removed += 1;
        }
        if (annotations.size() === 0) page.node.delete(PDFName.of("Annots"));
      }
      const output = await doc.save({ useObjectStreams: true });
      const verified = await readAnnotationSummary(output);
      const remaining = pageIndexes.reduce((sum, index) => sum + verified.pages[index].total, 0);
      if (removed < 1) throw new Error("No annotations from the selected types were found on the selected pages.");
      const safeName = (outputName.trim() || "cleaned.pdf").replace(/[\\/:*?\"<>|]+/g, "-");
      setResult({ bytes: output, name: safeName.toLowerCase().endsWith(".pdf") ? safeName : `${safeName}.pdf`, removed, remaining, pages: selectedPages.size, outputSize: output.byteLength });
    } catch (removeError) {
      setError(removeError?.message || "The PDF could not be cleaned. Try another file.");
    } finally { setBusy(false); }
  };

  const clear = () => { setFile(null); setBytes(null); setSummary(null); setResult(null); setError(""); setPageSelection("all"); setOutputName(""); setInputKey((key) => key + 1); };

  return <StudioPage title="Remove PDF Annotations" description="Clean up PDF comments, highlights, drawing markups, stamps, or link annotations. Choose annotation types and pages, preserve form fields, and verify what remains before downloading." category="PDF" href="/tools/remove-pdf-annotations" icon={MessageSquareOff} badge="PDF Cleanup Studio">
    <div className="grid gap-3 sm:grid-cols-3"><StudioStat label="Pages" value={summary?.pageCount ?? "—"} icon={FileText} /><StudioStat label="Annotations found" value={summary?.total ?? "—"} icon={MessageSquareOff} /><StudioStat label="Selected to remove" value={summary ? selectedAnnotationCount : "—"} icon={Trash2} /></div>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,.8fr)_minmax(0,1.2fr)]">
      <div className="space-y-5"><StudioCard className="p-5 sm:p-6"><div className="flex items-start gap-3"><span className="rounded-xl bg-purple-100 p-2.5 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><MessageSquareOff className="h-5 w-5" /></span><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Select a PDF</h2><p className="mt-1 text-sm leading-5 text-slate-500">Inspect annotation types before choosing what to remove. Files stay in this tab.</p></div></div><div className="mt-5 flex flex-wrap items-center gap-3"><input key={inputKey} type="file" accept="application/pdf,.pdf" onChange={(event) => { const next = event.target.files?.[0]; event.target.value = ""; loadFile(next); }} className="block max-w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-purple-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-purple-700 dark:text-slate-300 dark:file:bg-purple-950/40 dark:file:text-purple-200" />{file && <button type="button" onClick={clear} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300">New file</button>}</div>{file && <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-950"><FileText className="h-4 w-4 text-purple-600" /><span className="min-w-0 flex-1 truncate font-semibold text-slate-800 dark:text-slate-200">{file.name}</span><span className="shrink-0 text-slate-500">{formatBytes(file.size)}</span></div>}
          <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800"><div className="flex items-center justify-between gap-3"><h3 className="text-sm font-bold text-slate-900 dark:text-white">Annotation types</h3><button type="button" onClick={() => setOptions(Object.fromEntries(Object.keys(INITIAL_OPTIONS).map((key) => [key, true])))} className="text-xs font-bold text-purple-700 hover:underline dark:text-purple-300">Select all</button></div><div className="mt-3 space-y-2">{GROUPS.map((group) => <GeoToggle key={group.key} checked={options[group.key]} onChange={(checked) => setOptions((current) => ({ ...current, [group.key]: checked }))} label={`${group.label}${summary ? ` · ${summary.counts[group.key] || 0}` : ""}`} description={group.help} />)}</div></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2"><label className="block sm:col-span-2"><span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Pages to process</span><input value={pageSelection} onChange={(event) => setPageSelection(event.target.value)} placeholder="all or 1-3, 5" aria-invalid={Boolean(pageSelectionError)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" /><span className="mt-1 block text-xs text-slate-500">Use all, a page number, or ranges such as 1-3, 5. Blank means all pages.</span>{pageSelectionError && <span role="alert" className="mt-1 block text-xs text-rose-700 dark:text-rose-300">{pageSelectionError}</span>}</label><label className="block sm:col-span-2"><span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Output filename</span><input value={outputName} onChange={(event) => setOutputName(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" /></label></div>
          {error && <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
          <button type="button" onClick={remove} disabled={!bytes || !summary || !selectedAnnotationCount || Boolean(pageSelectionError) || busy} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Scanning or cleaning PDF…" : <><Trash2 className="h-4 w-4" />Remove selected annotations</>}</button>
        </StudioCard><StudioCard className="flex items-start gap-2 p-4 text-xs leading-5 text-slate-500"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /><p>Interactive form fields and their widget annotations are preserved. Removing a redaction mark only removes the mark; it does not redact or restore underlying page content.</p></StudioCard></div>
      <div className="space-y-5"><StudioCard className="overflow-hidden"><div className="flex items-center justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800"><div><h2 className="font-bold text-slate-900 dark:text-white">PDF annotation audit</h2><p className="mt-1 text-xs text-slate-500">Grouped by subtype · {summary ? `${summary.pageCount} page${summary.pageCount === 1 ? "" : "s"}` : "waiting for a document"}</p></div>{summary && <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">{summary.total} found</span>}</div><div className="p-4 sm:p-5">{summary ? <div className="grid gap-2 sm:grid-cols-2">{Object.entries(summary.types).length ? Object.entries(summary.types).sort((a, b) => b[1] - a[1]).map(([type, count]) => <div key={type} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50"><div><p className="text-sm font-bold text-slate-800 dark:text-slate-200">{type}</p><p className="mt-0.5 text-[11px] text-slate-500">{classify(type) === "widgets" ? "Form control · preserved" : GROUPS.find((group) => group.key === classify(type))?.label || "Other"}</p></div><span className="rounded-lg bg-white px-2.5 py-1.5 text-sm font-extrabold tabular-nums text-slate-900 dark:bg-slate-900 dark:text-white">{count}</span></div>) : <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900/50 dark:bg-emerald-950/20"><Check className="mx-auto h-7 w-7 text-emerald-600" /><p className="mt-2 font-bold text-emerald-800 dark:text-emerald-200">No annotations found</p><p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">This PDF already has a clean annotation layer.</p></div>}</div> : <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl bg-slate-50 text-center dark:bg-slate-950"><MessageSquareOff className="h-9 w-9 text-purple-300" /><p className="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">Upload a PDF to inspect comments and markup</p><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">The audit lists annotation types and counts before anything is removed.</p></div>}</div></StudioCard>
        {result && <StudioCard className="overflow-hidden border-emerald-200 dark:border-emerald-900/60"><div className="border-b border-emerald-100 bg-emerald-50/70 p-5 dark:border-emerald-900/40 dark:bg-emerald-950/20"><div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200"><Check className="h-5 w-5" /><h2 className="font-bold">Clean PDF is ready</h2></div><p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">{result.removed} annotation{result.removed === 1 ? "" : "s"} removed · {result.pages} selected page{result.pages === 1 ? "" : "s"} · {result.remaining} annotation{result.remaining === 1 ? "" : "s"} remain on those pages</p></div><div className="flex flex-wrap items-center justify-between gap-3 p-5"><div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900 dark:text-white">{result.name}</p><p className="mt-1 text-xs text-slate-500">{formatBytes(result.outputSize)} · original file remains untouched</p></div><button type="button" onClick={() => downloadPdf(result.bytes, result.name)} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"><Download className="h-4 w-4" />Download PDF</button></div></StudioCard>}
      </div>
    </div>
  </StudioPage>;
}
