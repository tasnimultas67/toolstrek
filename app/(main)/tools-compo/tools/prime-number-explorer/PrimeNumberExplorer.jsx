"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  ChevronDown,
  Copy,
  Download,
  Grid3X3,
  Hash,
  Info,
  RefreshCw,
  Search,
  Settings2,
  Sigma,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import StudioPage from "../StudioPage";
import { SelectField, STUDIO_FIELD, STUDIO_LABEL, StudioCard } from "../StudioUI";
import { analyzeInteger, PRIME_RANGE_LIMIT, sievePrimes, summarizePrimeRange } from "./primeMath";

const TOOL_HREF = "/tools/prime-number-explorer";

function GapChart({ gaps, mode, samples }) {
  const values = gaps.slice(0, samples);
  const width = 720;
  const height = 210;
  const pad = { left: 38, right: 16, top: 16, bottom: 34 };
  const maxGap = Math.max(2, ...values.map((item) => item.gap));
  const chartWidth = width - pad.left - pad.right;
  const chartHeight = height - pad.top - pad.bottom;
  const xFor = (index) => values.length <= 1 ? width / 2 : pad.left + (index / (values.length - 1)) * chartWidth;
  const yFor = (gap) => pad.top + chartHeight - (gap / maxGap) * chartHeight;
  const path = values.map((item, index) => `${index ? "L" : "M"} ${xFor(index)} ${yFor(item.gap)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Prime gap ${mode} chart for ${values.length} consecutive gaps`} className="w-full">
      {[0, 0.5, 1].map((step) => <g key={step}><line x1={pad.left} x2={width - pad.right} y1={pad.top + step * chartHeight} y2={pad.top + step * chartHeight} stroke="currentColor" strokeDasharray="3 5" className="text-slate-200 dark:text-slate-800" /><text x={pad.left - 8} y={pad.top + step * chartHeight + 3} textAnchor="end" fontSize="9" fill="currentColor" className="text-slate-400">{Math.round(maxGap * (1 - step))}</text></g>)}
      {values.length > 1 && mode === "line" && <path d={path} fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
      {values.map((item, index) => mode === "bars" ? <g key={`${item.from}-${item.to}`}><rect x={xFor(index) - Math.max(2, chartWidth / values.length / 3)} y={yFor(item.gap)} width={Math.max(4, chartWidth / values.length / 1.5)} height={pad.top + chartHeight - yFor(item.gap)} rx="2" fill={item.gap === 2 ? "#10b981" : "#8b5cf6"} opacity="0.85" /><title>{`${item.from} → ${item.to}: gap ${item.gap}`}</title></g> : <g key={`${item.from}-${item.to}`}><circle cx={xFor(index)} cy={yFor(item.gap)} r={item.gap === 2 ? 4 : 2.8} fill={item.gap === 2 ? "#10b981" : "#8b5cf6"}><title>{`${item.from} → ${item.to}: gap ${item.gap}`}</title></circle></g>)}
      <text x={pad.left} y={height - 8} fontSize="9" fill="currentColor" className="text-slate-400">Gap sequence · {values.length} transitions</text>
    </svg>
  );
}

function FactorBars({ factors }) {
  const maxExponent = Math.max(1, ...factors.map((factor) => factor.exponent));
  return <div className="space-y-2">{factors.map(({ prime, exponent }) => <div key={String(prime)} className="grid grid-cols-[minmax(2rem,auto)_1fr_auto] items-center gap-3"><span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">{String(prime)}</span><div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-purple-500" style={{ width: `${Math.max(8, (exponent / maxExponent) * 100)}%` }} /></div><span className="text-[10px] font-bold text-slate-500">power {exponent}</span></div>)}</div>;
}

async function copyText(value) {
  await navigator.clipboard.writeText(value);
}

function downloadText(filename, value) {
  const blob = new Blob([value], { type: "text/plain;charset=utf-8" });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(href);
}

export default function PrimeNumberExplorer() {
  const [rangeStart, setRangeStart] = useState("1");
  const [rangeEnd, setRangeEnd] = useState("200");
  const [gridLimit, setGridLimit] = useState("200");
  const [gridFilter, setGridFilter] = useState("all");
  const [gapMode, setGapMode] = useState("bars");
  const [gapSamples, setGapSamples] = useState("40");
  const [factorDisplay, setFactorDisplay] = useState("powers");
  const [highlightTwins, setHighlightTwins] = useState(true);
  const [showNumberGrid, setShowNumberGrid] = useState(true);
  const [showGapChart, setShowGapChart] = useState(true);
  const [showDivisionSteps, setShowDivisionSteps] = useState(true);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [factorInput, setFactorInput] = useState("360");
  const [factorProfile, setFactorProfile] = useState(null);
  const [factorError, setFactorError] = useState("");

  const sieve = useMemo(() => sievePrimes(Number(rangeEnd)), [rangeEnd]);
  const analysis = useMemo(() => summarizePrimeRange(rangeStart, rangeEnd, sieve.primes), [rangeStart, rangeEnd, sieve.primes]);
  const rangeNumbers = useMemo(() => {
    if (analysis.error) return [];
    const count = Math.min(analysis.width, Number(gridLimit) || 200);
    const primeSet = new Set(analysis.primes);
    return Array.from({ length: count }, (_, index) => {
      const value = analysis.start + index;
      return { value, prime: primeSet.has(value), one: value === 1 };
    }).filter((item) => gridFilter === "all" || (gridFilter === "primes" ? item.prime : !item.prime && !item.one));
  }, [analysis, gridLimit, gridFilter]);

  const handleAnalyze = () => {
    const result = analyzeInteger(factorInput);
    setFactorProfile(result.error ? null : result);
    setFactorError(result.error || "");
  };

  const reset = () => {
    setRangeStart("1"); setRangeEnd("200"); setGridLimit("200"); setGridFilter("all"); setGapMode("bars"); setGapSamples("40"); setFactorDisplay("powers");
    setHighlightTwins(true); setShowNumberGrid(true); setShowGapChart(true); setShowDivisionSteps(true); setFactorInput("360"); setFactorProfile(null); setFactorError("");
  };

  const report = () => {
    if (analysis.error) return "Prime range is invalid.";
    const lines = [
      `Prime range: ${analysis.start}–${analysis.end}`,
      `Prime count: ${analysis.primes.length}`,
      `Density: ${analysis.density.toFixed(2)}%`,
      `Twin prime pairs: ${analysis.twins.map((pair) => pair.join(", ")).join("; ") || "none"}`,
      `Prime factors: ${factorProfile?.factorString || "not analyzed"}`,
      `Primes: ${analysis.primes.join(", ")}`,
    ];
    return lines.join("\n");
  };

  const copyReport = async () => {
    try { await copyText(report()); toast.success("Explorer report copied."); }
    catch { toast.error("Clipboard access is unavailable in this browser."); }
  };

  return (
    <StudioPage
      title="Prime Number Explorer"
      description="Explore prime density, twin primes and gap patterns across a range, then inspect the exact factorization of any integer up to one trillion. A sieve-backed number grid and live gap chart make number theory visible."
      category="Math"
      href={TOOL_HREF}
      icon={Sigma}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Primes in range</p><p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">{analysis.error ? "—" : analysis.primes.length.toLocaleString()}</p><p className="mt-1 text-xs text-slate-500">{analysis.error ? "Check range" : `${analysis.start.toLocaleString()} to ${analysis.end.toLocaleString()}`}</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Prime density</p><p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">{analysis.error ? "—" : `${analysis.density.toFixed(1)}%`}</p><p className="mt-1 text-xs text-slate-500">Primes ÷ integers in range</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Twin prime pairs</p><p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">{analysis.error ? "—" : analysis.twins.length.toLocaleString()}</p><p className="mt-1 text-xs text-slate-500">Prime pairs with a gap of 2</p></div>
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Average prime gap</p><p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">{analysis.error || analysis.averageGap === null ? "—" : analysis.averageGap.toFixed(2)}</p><p className="mt-1 text-xs text-slate-500">Largest gap: {analysis.error ? "—" : analysis.maxGap ?? "—"}</p></div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
        <StudioCard className="p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Search className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Explore a number range</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Set a custom interval to reveal prime distribution and patterns.</p></div></div>
          <div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="prime-range-start" className={STUDIO_LABEL}>Start at</label><input id="prime-range-start" type="number" min="1" max={PRIME_RANGE_LIMIT} step="1" value={rangeStart} onChange={(event) => setRangeStart(event.target.value)} className={STUDIO_FIELD} /></div><div><label htmlFor="prime-range-end" className={STUDIO_LABEL}>End at</label><input id="prime-range-end" type="number" min="1" max={PRIME_RANGE_LIMIT} step="1" value={rangeEnd} onChange={(event) => setRangeEnd(event.target.value)} className={STUDIO_FIELD} /></div></div>
          <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => { setRangeStart("1"); setRangeEnd("100"); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300">1–100</button><button type="button" onClick={() => { setRangeStart("100"); setRangeEnd("500"); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300">100–500</button><button type="button" onClick={() => { setRangeStart("900"); setRangeEnd("1200"); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300">900–1,200</button><button type="button" onClick={() => { setRangeStart("1"); setRangeEnd("10000"); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300">First 10,000</button></div>
          {analysis.error && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{analysis.error}</p>}

          <div className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button type="button" onClick={() => setIsAdvancedOpen((open) => !open)} aria-expanded={isAdvancedOpen} aria-controls="prime-advanced-options" className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Settings2 className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Explorer controls</span><span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">Grid size, prime filter, chart mode and factor output</span></span></span><ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${isAdvancedOpen ? "rotate-180" : ""}`} /></button>
            {isAdvancedOpen && <div id="prime-advanced-options" className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2">
              <SelectField id="prime-grid-size" label="Number grid window" value={gridLimit} onChange={setGridLimit} options={[{ value: "100", label: "100 integers" }, { value: "200", label: "200 integers" }, { value: "400", label: "400 integers" }, { value: "800", label: "800 integers" }]} />
              <SelectField id="prime-grid-filter" label="Grid filter" value={gridFilter} onChange={setGridFilter} options={[{ value: "all", label: "All numbers" }, { value: "primes", label: "Primes only" }, { value: "composites", label: "Composites only" }]} />
              <SelectField id="prime-gap-mode" label="Gap chart style" value={gapMode} onChange={setGapMode} options={[{ value: "bars", label: "Bars" }, { value: "line", label: "Line" }]} />
              <SelectField id="prime-gap-samples" label="Gap samples" value={gapSamples} onChange={setGapSamples} options={[{ value: "20", label: "First 20 gaps" }, { value: "40", label: "First 40 gaps" }, { value: "80", label: "First 80 gaps" }]} />
              <SelectField id="prime-factor-display" label="Factor format" value={factorDisplay} onChange={setFactorDisplay} options={[{ value: "powers", label: "Prime powers · 2³ × 3²" }, { value: "expanded", label: "Expanded · 2 × 2 × 2 × 3 × 3" }]} />
              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Highlight twin primes</span><span className="text-xs text-slate-500">Mark both members of gap-2 pairs.</span></span><input type="checkbox" checked={highlightTwins} onChange={(event) => setHighlightTwins(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label>
              {[["grid", "Number grid", showNumberGrid, setShowNumberGrid], ["chart", "Prime-gap chart", showGapChart, setShowGapChart], ["steps", "Factorization working", showDivisionSteps, setShowDivisionSteps]].map(([key, label, checked, setter]) => <label key={key} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span className="text-sm font-semibold text-slate-800 dark:text-slate-100">Show {label.toLowerCase()}</span><input type="checkbox" checked={checked} onChange={(event) => setter(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label>)}
            </div>}
          </div>
          <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800"><button type="button" onClick={reset} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"><RefreshCw className="h-4 w-4" />Reset</button><button type="button" onClick={copyReport} disabled={Boolean(analysis.error)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-purple-800 disabled:opacity-50 dark:bg-purple-600"><Copy className="h-4 w-4" />Copy range report</button><button type="button" onClick={() => downloadText("prime-number-report.txt", report())} disabled={Boolean(analysis.error)} aria-label="Download prime range report" className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 text-slate-600 hover:text-purple-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"><Download className="h-4 w-4" /></button></div>
        </StudioCard>

        <section className="min-w-0 space-y-5">
          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800"><div><div className="flex items-center gap-2"><Grid3X3 className="h-4 w-4 text-purple-600 dark:text-purple-300" /><h2 className="text-lg font-bold text-slate-900 dark:text-white">Prime map</h2></div><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{analysis.error ? "Enter a valid range" : `Showing ${rangeNumbers.length.toLocaleString()} ${gridFilter === "all" ? "integers" : gridFilter} from ${analysis.start.toLocaleString()}`}</p></div><span className="rounded-full bg-purple-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-purple-800 dark:bg-purple-950/50 dark:text-purple-200">Sieve of Eratosthenes</span></div>
            {analysis.error ? <div className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-700">A valid range will render here.</div> : showNumberGrid ? <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-10">{rangeNumbers.map(({ value, prime, one }) => <div key={value} title={one ? "1 is neither prime nor composite" : prime ? `${value} is prime` : `${value} is composite`} className={`relative flex aspect-square min-w-0 items-center justify-center rounded-xl border text-xs font-bold tabular-nums transition sm:text-sm ${prime ? "border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-900/60 dark:bg-purple-950/30 dark:text-purple-200" : one ? "border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900" : "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-500"} ${highlightTwins && analysis.twins.some(([left, right]) => left === value || right === value) ? "ring-2 ring-emerald-400 ring-offset-1 dark:ring-offset-slate-950" : ""}`}>{value}{prime && <span aria-hidden="true" className="absolute right-1 top-0.5 text-[7px] text-purple-500">●</span>}</div>)}</div> : <div className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-700">Number grid hidden by your display settings.</div>}
            {rangeNumbers.length === Number(gridLimit) && analysis.width > rangeNumbers.length && <p className="mt-3 text-xs text-slate-500">The grid is capped at {gridLimit} numbers. The prime count and export still use the full selected range.</p>}
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[10px] font-bold text-slate-500"><span className="text-purple-700 dark:text-purple-300">● Prime</span><span className="text-slate-400">● Composite</span><span className="rounded-full ring-2 ring-emerald-400 ring-offset-1 dark:ring-offset-slate-950" /> Twin-prime member</div>
          </StudioCard>

          {showGapChart && !analysis.error && <StudioCard className="p-5 sm:p-6"><div className="mb-2 flex items-center justify-between gap-3"><div><h3 className="text-sm font-bold text-slate-900 dark:text-white">Prime gaps</h3><p className="mt-1 text-xs text-slate-500">Distance between neighboring primes; green marks twin primes.</p></div><BarChart3 className="h-4 w-4 text-purple-500" /></div>{analysis.gaps.length ? <GapChart gaps={analysis.gaps} mode={gapMode} samples={Number(gapSamples)} /> : <div className="flex h-36 items-center justify-center text-xs text-slate-500">At least two primes are needed to compare a gap.</div>}</StudioCard>}

          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4 flex items-start gap-3"><div className="rounded-xl bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"><Hash className="h-5 w-5" /></div><div><h2 className="text-base font-bold text-slate-900 dark:text-white">Factor a specific integer</h2><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Exact trial division for integers through one trillion.</p></div></div>
            <div className="flex flex-col gap-2 sm:flex-row"><input aria-label="Integer to factor" type="text" inputMode="numeric" value={factorInput} onChange={(event) => { setFactorInput(event.target.value); setFactorError(""); }} className={`${STUDIO_FIELD} min-w-0 flex-1 font-mono`} placeholder="e.g. 360" /><button type="button" onClick={handleAnalyze} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"><Search className="h-4 w-4" />Analyze</button></div>
            {factorError && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{factorError}</p>}
            {factorProfile && <div className="mt-4 space-y-4">
              <div className={`rounded-2xl border p-4 ${factorProfile.kind === "prime" ? "border-purple-200 bg-purple-50 dark:border-purple-900/50 dark:bg-purple-950/20" : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950"}`}><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{factorProfile.kind === "unit" ? "Multiplicative identity" : factorProfile.kind === "prime" ? "Prime number" : "Composite number"}</span>{factorProfile.isSquare && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">Perfect square</span>}</div><p className="mt-2 break-all font-mono text-lg font-extrabold text-slate-900 dark:text-white">{factorDisplay === "powers" ? factorProfile.factorString : factorProfile.expandedFactors.join(" × ") || "1"}</p><p className="mt-2 text-xs text-slate-500">{factorProfile.divisorCount.toLocaleString()} positive divisor{factorProfile.divisorCount === 1 ? "" : "s"} · digit sum {factorProfile.digitSum}</p></div>
              {factorProfile.factors.length > 0 && <FactorBars factors={factorProfile.factors} />}
              {showDivisionSteps && factorProfile.divisionSteps.length > 0 && <details className="rounded-xl border border-slate-200 px-3 py-2.5 dark:border-slate-700"><summary className="cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-200">Show division working · {factorProfile.divisionSteps.length} steps</summary><ol className="mt-3 max-h-40 space-y-1 overflow-auto font-mono text-[11px] text-slate-500">{factorProfile.divisionSteps.map((step, index) => <li key={`${step}-${index}`}>{step}</li>)}</ol></details>}
            </div>}
          </StudioCard>
        </section>
      </div>

      <StudioCard className="p-5 sm:p-6"><div className="flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Sparkles className="h-5 w-5" /></div><div><h2 className="font-bold text-slate-900 dark:text-white">What makes a prime?</h2><div className="mt-2 grid gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300 sm:grid-cols-3"><p><strong>Prime:</strong> a whole number greater than 1 with exactly two positive divisors: 1 and itself.</p><p><strong>Composite:</strong> a whole number greater than 1 that can be factored into smaller primes.</p><p><strong>Twin primes:</strong> a pair of primes separated by exactly 2, such as 11 and 13.</p></div></div></div><div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500 dark:bg-slate-950"><Info className="mt-0.5 h-4 w-4 shrink-0 text-purple-500" />The range uses a local sieve, while single-number factorization uses exact integer division. Your numbers stay in this browser.</div></StudioCard>
    </StudioPage>
  );
}
