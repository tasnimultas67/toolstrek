"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  ChevronDown,
  Copy,
  Download,
  ListOrdered,
  RefreshCw,
  Settings2,
  Sigma,
  Sparkles,
  Table2,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import StudioPage from "../StudioPage";
import { SelectField, STUDIO_FIELD, STUDIO_LABEL, StudioCard } from "../StudioUI";
import { exploreSequence, formatSequenceValue } from "./sequenceMath";

const TOOL_HREF = "/tools/sequence-pattern-explorer";

const PRESETS = [
  { label: "Arithmetic", description: "Add the same amount", terms: "4, 9, 14, 19, 24", model: "arithmetic" },
  { label: "Geometric", description: "Multiply by a fixed ratio", terms: "3, 6, 12, 24, 48", model: "geometric" },
  { label: "Fibonacci-like", description: "Add the previous two", terms: "2, 3, 5, 8, 13, 21", model: "fibonacci" },
  { label: "Square numbers", description: "Constant second differences", terms: "1, 4, 9, 16, 25", model: "auto" },
];

const MODEL_OPTIONS = [
  { value: "auto", label: "Auto-detect a likely pattern" },
  { value: "arithmetic", label: "Arithmetic · constant difference" },
  { value: "geometric", label: "Geometric · constant ratio" },
  { value: "fibonacci", label: "Fibonacci-like · previous two terms" },
  { value: "quadratic", label: "Quadratic · constant second difference" },
  { value: "cubic", label: "Cubic · constant third difference" },
];

function SequenceChart({ terms, mode, precision }) {
  const width = 720;
  const height = 250;
  const pad = { left: 54, right: 20, top: 22, bottom: 42 };
  const values = terms.map((term) => term.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || Math.max(1, Math.abs(max) * 0.2);
  const chartWidth = width - pad.left - pad.right;
  const chartHeight = height - pad.top - pad.bottom;
  const xFor = (index) => values.length <= 1 ? width / 2 : pad.left + (index / (values.length - 1)) * chartWidth;
  const yFor = (value) => pad.top + ((max + span * 0.08 - value) / (span * 1.16)) * chartHeight;
  const baseline = min > 0 ? pad.top + chartHeight : max < 0 ? pad.top : yFor(0);
  const path = terms.map((term, index) => `${index ? "L" : "M"} ${xFor(index)} ${yFor(term.value)}`).join(" ");
  const barWidth = Math.min(30, chartWidth / Math.max(values.length, 1) * 0.54);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Sequence terms plotted by index" className="w-full overflow-visible">
      {[0, 0.5, 1].map((step) => {
        const y = pad.top + step * chartHeight;
        const value = max + span * 0.08 - (step * span * 1.16);
        return <g key={step}><line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="currentColor" strokeDasharray="3 5" className="text-slate-200 dark:text-slate-800" /><text x={pad.left - 9} y={y + 3} textAnchor="end" fontSize="9" fill="currentColor" className="text-slate-400">{formatSequenceValue(value, precision)}</text></g>;
      })}
      {mode === "line" && terms.length > 1 && <path d={path} fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
      {terms.map((term, index) => mode === "bars" ? (
        <g key={`${term.index}-${index}`}>
          <rect x={xFor(index) - barWidth / 2} y={Math.min(yFor(term.value), baseline)} width={barWidth} height={Math.max(2, Math.abs(baseline - yFor(term.value)))} rx="4" fill={term.isFuture ? "#a78bfa" : "#6d45c3"} opacity="0.92" />
          <title>{`Term ${term.index}: ${formatSequenceValue(term.value, precision)}${term.isFuture ? " (predicted)" : ""}`}</title>
        </g>
      ) : (
        <g key={`${term.index}-${index}`}>
          <circle cx={xFor(index)} cy={yFor(term.value)} r={term.isFuture ? 5 : 4} fill={term.isFuture ? "#c4b5fd" : "#6d45c3"} stroke="white" strokeWidth="1.5" />
          <title>{`Term ${term.index}: ${formatSequenceValue(term.value, precision)}${term.isFuture ? " (predicted)" : ""}`}</title>
        </g>
      ))}
      {terms.filter((_, index) => index === 0 || index === terms.length - 1 || index === Math.floor((terms.length - 1) / 2)).map((term, index) => <text key={`${term.index}-${index}`} x={xFor(terms.indexOf(term))} y={height - 12} textAnchor="middle" fontSize="9" fill="currentColor" className="text-slate-400">n={term.index}</text>)}
    </svg>
  );
}

function makeReport(result, precision) {
  if (result.error) return "Sequence analysis is unavailable until the input is valid.";
  const rows = result.terms.map((term) => `| ${term.index} | ${formatSequenceValue(term.value, precision)} | ${term.isFuture ? "Predicted" : "Given"} |`).join("\n");
  return [
    "# Sequence pattern analysis",
    `Pattern: ${result.pattern.label}`,
    `Auto-detected: ${result.detectedPattern.label}`,
    `Rule: ${result.steps[0]}`,
    "",
    "| n | Term | Type |",
    "| ---: | ---: | :--- |",
    rows,
    "",
    "## Working",
    ...result.steps.map((step, index) => `${index + 1}. ${step}`),
  ].join("\n");
}

function makeCsv(result) {
  if (result.error) return "Index,Term,Type\n";
  return ["Index,Term,Type", ...result.terms.map((term) => `${term.index},${term.value},${term.isFuture ? "Predicted" : "Given"}`)].join("\n");
}

async function copyText(value) {
  await navigator.clipboard.writeText(value);
}

function downloadText(filename, value) {
  const href = URL.createObjectURL(new Blob([value], { type: "text/plain;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(href);
}

export default function SequencePatternExplorer() {
  const [termsInput, setTermsInput] = useState("1, 4, 9, 16, 25");
  const [model, setModel] = useState("auto");
  const [futureCount, setFutureCount] = useState("6");
  const [startIndex, setStartIndex] = useState("1");
  const [precision, setPrecision] = useState("4");
  const [chartMode, setChartMode] = useState("line");
  const [showGraph, setShowGraph] = useState(true);
  const [showDifferenceTable, setShowDifferenceTable] = useState(true);
  const [showWorking, setShowWorking] = useState(true);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const result = useMemo(
    () => exploreSequence(termsInput, model, Number(futureCount), Number(startIndex)),
    [termsInput, model, futureCount, startIndex],
  );

  const reset = () => {
    setTermsInput("1, 4, 9, 16, 25"); setModel("auto"); setFutureCount("6"); setStartIndex("1"); setPrecision("4");
    setChartMode("line"); setShowGraph(true); setShowDifferenceTable(true); setShowWorking(true);
  };

  const handleCopy = async () => {
    try { await copyText(makeReport(result, Number(precision))); toast.success("Sequence report copied."); }
    catch { toast.error("Clipboard access is unavailable in this browser."); }
  };

  return (
    <StudioPage
      title="Sequence Pattern Explorer"
      description="Reveal arithmetic, geometric, Fibonacci-like and finite-difference patterns. Extend a sequence, inspect every step, and compare the observed terms with a live chart and difference table."
      category="Math"
      href={TOOL_HREF}
      icon={TrendingUp}
      badge="Sequence Analysis Studio"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Likely pattern</p><p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">{result.error ? "—" : result.detectedPattern.label}</p><p className="mt-1 text-xs text-slate-500">Auto-detected from the given terms</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Next term</p><p className="mt-1 text-2xl font-extrabold tabular-nums text-purple-700 dark:text-purple-300">{result.error ? "—" : formatSequenceValue(result.futureTerms[0], Number(precision))}</p><p className="mt-1 text-xs text-slate-500">Under the selected model</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Terms analyzed</p><p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">{result.error ? "—" : result.inputTerms.length}</p><p className="mt-1 text-xs text-slate-500">Up to 20 given values</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Predictions</p><p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">{result.error ? "—" : result.futureTerms.length}</p><p className="mt-1 text-xs text-slate-500">Generated with your display settings</p></div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,.86fr)_minmax(0,1.14fr)]">
        <StudioCard className="p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><ListOrdered className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Enter a sequence</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Use commas, spaces, or semicolons. At least three terms help distinguish patterns.</p></div></div>
          <label htmlFor="sequence-terms" className={STUDIO_LABEL}>Known terms</label>
          <textarea id="sequence-terms" value={termsInput} onChange={(event) => setTermsInput(event.target.value)} rows={3} spellCheck="false" className={`${STUDIO_FIELD} resize-y font-mono leading-6`} placeholder="1, 4, 9, 16, 25" />
          <div className="mt-4"><p className={STUDIO_LABEL}>Try a sequence</p><div className="grid grid-cols-2 gap-2">{PRESETS.map((preset) => <button key={preset.label} type="button" onClick={() => { setTermsInput(preset.terms); setModel(preset.model); }} className="rounded-xl border border-slate-200 p-3 text-left transition hover:border-purple-300 hover:bg-purple-50/50 dark:border-slate-700 dark:hover:border-purple-800 dark:hover:bg-purple-950/20"><span className="block text-xs font-bold text-slate-800 dark:text-slate-100">{preset.label}</span><span className="mt-1 block text-[10px] leading-4 text-slate-500">{preset.description}</span></button>)}</div></div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <SelectField id="sequence-model" label="Pattern model" value={model} onChange={setModel} options={MODEL_OPTIONS} />
            <div><label htmlFor="sequence-future-count" className={STUDIO_LABEL}>Future terms (1–12)</label><input id="sequence-future-count" type="number" min="1" max="12" step="1" value={futureCount} onChange={(event) => { const value = event.target.value; setFutureCount(value === "" ? "" : String(Math.max(1, Math.min(12, Math.trunc(Number(value)) || 1)))); }} className={STUDIO_FIELD} /><p className="mt-1 text-xs text-slate-500">Choose how many terms to project.</p></div>
          </div>
          {result.error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{result.error}</p>}

          <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button type="button" onClick={() => setAdvancedOpen((open) => !open)} aria-expanded={advancedOpen} aria-controls="sequence-advanced-options" className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Settings2 className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Display & model controls</span><span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">Starting index, precision, chart and working table</span></span></span><ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${advancedOpen ? "rotate-180" : ""}`} /></button>
            {advancedOpen && <div id="sequence-advanced-options" className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2">
              <div><label htmlFor="sequence-start-index" className={STUDIO_LABEL}>First term index</label><input id="sequence-start-index" type="number" min="-1000" max="1000" step="1" value={startIndex} onChange={(event) => setStartIndex(event.target.value)} className={STUDIO_FIELD} /><p className="mt-1 text-xs text-slate-500">Set the index assigned to your first known value.</p></div>
              <SelectField id="sequence-precision" label="Decimal precision" value={precision} onChange={setPrecision} options={[0, 2, 4, 6, 8].map((places) => ({ value: String(places), label: `${places} decimal place${places === 1 ? "" : "s"}` }))} />
              <SelectField id="sequence-chart-mode" label="Chart style" value={chartMode} onChange={setChartMode} options={[{ value: "line", label: "Connected points" }, { value: "bars", label: "Term bars" }]} />
              {[["graph", "Live term chart", showGraph, setShowGraph], ["differences", "Difference table", showDifferenceTable, setShowDifferenceTable], ["working", "Step-by-step explanation", showWorking, setShowWorking]].map(([key, label, checked, setter]) => <label key={key} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span className="text-sm font-semibold text-slate-800 dark:text-slate-100">Show {label.toLowerCase()}</span><input type="checkbox" checked={checked} onChange={(event) => setter(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label>)}
            </div>}
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800"><button type="button" onClick={reset} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"><RefreshCw className="h-4 w-4" />Reset</button><button type="button" onClick={handleCopy} disabled={Boolean(result.error)} className="inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-purple-800 disabled:opacity-50 dark:bg-purple-600"><Copy className="h-4 w-4" />Copy analysis</button><button type="button" onClick={() => downloadText("sequence-analysis.md", makeReport(result, Number(precision)))} disabled={Boolean(result.error)} aria-label="Download sequence analysis as Markdown" className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 text-slate-600 hover:text-purple-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"><Download className="h-4 w-4" /></button><button type="button" onClick={() => downloadText("sequence-terms.csv", makeCsv(result))} disabled={Boolean(result.error)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:text-purple-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300">CSV</button></div>
        </StudioCard>

        <div className="space-y-6">
          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div className="flex items-start gap-3"><div className="rounded-xl bg-indigo-100 p-2 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300"><Activity className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Pattern analysis</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Compare a suggested rule with the model you selected.</p></div></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">{result.error ? "Awaiting input" : model === "auto" ? "Auto model" : "Custom model"}</span></div>
            {result.error ? <div className="flex min-h-32 items-center justify-center rounded-2xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-700">A valid sequence will appear here.</div> : <>
              <div className="rounded-2xl border border-purple-100 bg-purple-50/70 p-4 dark:border-purple-900/40 dark:bg-purple-950/20"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-bold uppercase tracking-wide text-purple-800 dark:text-purple-200">{result.pattern.label}</p>{model !== "auto" && <p className="text-[10px] text-slate-500">Auto-detected: {result.detectedPattern.label}</p>}</div><p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">{result.steps[0]}</p></div>
              <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Next values</span>{result.futureTerms.map((term, index) => <span key={`${term}-${index}`} className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-100">{formatSequenceValue(term, Number(precision))}</span>)}</div>
              {showWorking && <ol className="mt-4 space-y-2">{result.steps.map((step, index) => <li key={`${step}-${index}`} className="flex gap-3 text-xs leading-5 text-slate-600 dark:text-slate-300"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-bold text-purple-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-purple-300 dark:ring-slate-700">{index + 1}</span>{step}</li>)}</ol>}
            </>}
          </StudioCard>

          {showGraph && <StudioCard className="p-5 sm:p-6"><div className="mb-2 flex items-center justify-between gap-3"><div><h3 className="text-sm font-bold text-slate-900 dark:text-white">Term progression</h3><p className="mt-1 text-xs text-slate-500">Filled markers are given terms; lighter markers are predictions.</p></div><BarChart3 className="h-4 w-4 text-purple-500" /></div>{result.error ? <div className="flex h-44 items-center justify-center text-xs text-slate-500">A valid sequence is needed to plot terms.</div> : <SequenceChart terms={result.terms} mode={chartMode} precision={Number(precision)} />}</StudioCard>}

          <StudioCard className="overflow-hidden p-0"><div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800"><Table2 className="h-4 w-4 text-purple-600 dark:text-purple-300" /><h3 className="text-sm font-bold text-slate-900 dark:text-white">Extended sequence</h3></div>{result.error ? <div className="p-5 text-sm text-slate-500">Valid input is required to show the term table.</div> : <div className="max-h-64 overflow-auto"><table className="w-full min-w-[420px] text-left text-xs"><thead className="sticky top-0 bg-slate-50 text-[10px] uppercase tracking-wide text-slate-400 dark:bg-slate-950"><tr><th className="px-5 py-3">Index (n)</th><th className="px-5 py-3">Term value</th><th className="px-5 py-3">First difference</th><th className="px-5 py-3">Status</th></tr></thead><tbody>{result.terms.map((term) => <tr key={term.index} className={`border-t border-slate-100 dark:border-slate-800 ${term.isFuture ? "bg-purple-50/60 dark:bg-purple-950/10" : ""}`}><td className="px-5 py-3 font-mono text-slate-500">{term.index}</td><td className="px-5 py-3 font-mono font-bold text-slate-900 dark:text-white">{formatSequenceValue(term.value, Number(precision))}</td><td className="px-5 py-3 font-mono text-slate-500">{term.difference === null ? "—" : formatSequenceValue(term.difference, Number(precision))}</td><td className="px-5 py-3"><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${term.isFuture ? "bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-200" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>{term.isFuture ? "Predicted" : "Given"}</span></td></tr>)}</tbody></table></div>}</StudioCard>
        </div>
      </div>

      {showDifferenceTable && <StudioCard className="overflow-hidden p-5 sm:p-6"><div className="mb-4 flex items-start gap-3"><div className="rounded-xl bg-amber-100 p-2 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"><Sigma className="h-5 w-5" /></div><div><h2 className="text-base font-bold text-slate-900 dark:text-white">Forward-difference table</h2><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Each row compares neighboring values in the row above. Constant differences reveal polynomial patterns.</p></div></div>{result.error ? <div className="rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-500 dark:border-slate-700">Enter valid terms to build the table.</div> : <div className="overflow-x-auto"><table className="min-w-full border-separate border-spacing-y-2 text-left text-xs"><tbody>{result.levels.map((level, order) => <tr key={order}><th className="sticky left-0 min-w-24 rounded-l-lg bg-slate-50 px-3 py-2 font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{order === 0 ? "Terms" : order === 1 ? "Δ" : `Δ${"²³⁴⁵"[order - 2] || order}`}</th>{level.map((value, index) => <td key={`${order}-${index}`} className={`min-w-20 rounded-lg px-3 py-2 font-mono ${order > 0 && level.length > 1 && Math.abs(value - level[0]) < 1e-9 ? "bg-emerald-50 font-bold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200" : "bg-slate-50 text-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}>{formatSequenceValue(value, Number(precision))}</td>)}</tr>)}</tbody></table></div>}</StudioCard>}

      <StudioCard className="p-5 sm:p-6"><div className="flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Sparkles className="h-5 w-5" /></div><div><h2 className="font-bold text-slate-900 dark:text-white">A pattern is a model</h2><div className="mt-2 grid gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300 sm:grid-cols-3"><p><strong>Arithmetic:</strong> add one fixed difference to move from term to term.</p><p><strong>Geometric:</strong> multiply each term by one fixed ratio.</p><p><strong>Finite differences:</strong> constant differences at order two or higher suggest a polynomial sequence.</p></div></div></div><div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500 dark:bg-slate-950"><TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-purple-500" />A finite list can fit more than one rule. Predictions follow the selected model and are mathematical extrapolations, not a guarantee of the intended original rule.</div></StudioCard>
    </StudioPage>
  );
}
