"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Calculator,
  ChevronDown,
  CircleHelp,
  Copy,
  Focus,
  RefreshCw,
  Settings2,
  Sparkles,
  SquareFunction,
  Triangle,
} from "lucide-react";
import { toast } from "sonner";
import StudioPage from "../StudioPage";
import { SelectField, STUDIO_CARD, STUDIO_FIELD, STUDIO_LABEL, StudioCard } from "../StudioUI";
import { calculateQuadratic, formatQuadraticNumber } from "./quadraticMath";

const TOOL_HREF = "/tools/quadratic-equation";

function CoefficientInput({ id, label, value, onChange, term }) {
  return <div><label htmlFor={id} className={STUDIO_LABEL}>{label}</label><div className="flex min-w-0 items-center gap-2"><span className="shrink-0 font-serif text-xl font-bold italic text-purple-700 dark:text-purple-300">{term}</span><input id={id} type="number" step="any" min="-1000000" max="1000000" value={value} onChange={(event) => onChange(event.target.value)} className={STUDIO_FIELD} /></div></div>;
}

function ParabolaGraph({ result, center, range, resolution, showRoots, showVertex, showYIntercept }) {
  const width = 760;
  const height = 360;
  const pad = { top: 24, right: 28, bottom: 46, left: 58 };
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  const { a, b, c } = result.numeric;
  const xMin = center - range;
  const xMax = center + range;
  const sampleCount = Number(resolution);
  const points = Array.from({ length: sampleCount }, (_, index) => {
    const x = xMin + ((xMax - xMin) * index) / (sampleCount - 1);
    return { x, y: a * x * x + b * x + c };
  }).filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y));
  const realRootValues = result.kind === "quadratic" && result.discriminant >= 0n
    ? result.approximateRoots
    : result.kind === "linear" ? result.approximateRoots : [];
  const specials = [];
  if (result.vertex && result.vertex.xValue >= xMin && result.vertex.xValue <= xMax) specials.push(result.vertex.yValue);
  if (showRoots) specials.push(...realRootValues.filter((root) => root >= xMin && root <= xMax).map(() => 0));
  if (showYIntercept && xMin <= 0 && xMax >= 0) specials.push(c);
  const values = [...points.map(({ y }) => y), ...specials].filter(Number.isFinite);
  let yMin = Math.min(...values, 0);
  let yMax = Math.max(...values, 0);
  if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) { yMin = -1; yMax = 1; }
  if (Math.abs(yMax - yMin) < 1e-9) { yMin -= 1; yMax += 1; }
  const yPadding = (yMax - yMin) * 0.1;
  yMin -= yPadding;
  yMax += yPadding;
  const xFor = (value) => pad.left + ((value - xMin) / (xMax - xMin)) * plotWidth;
  const yFor = (value) => pad.top + ((yMax - value) / (yMax - yMin)) * plotHeight;
  const path = points.map(({ x, y }, index) => `${index === 0 ? "M" : "L"} ${xFor(x).toFixed(2)} ${yFor(y).toFixed(2)}`).join(" ");
  const xTicks = Array.from({ length: 5 }, (_, index) => xMin + ((xMax - xMin) * index) / 4);
  const yTicks = Array.from({ length: 5 }, (_, index) => yMin + ((yMax - yMin) * index) / 4);
  const hasZeroY = yMin <= 0 && yMax >= 0;
  const hasZeroX = xMin <= 0 && xMax >= 0;
  const vertexInFrame = result.vertex && result.vertex.xValue >= xMin && result.vertex.xValue <= xMax && result.vertex.yValue >= yMin && result.vertex.yValue <= yMax;
  const rootsInFrame = realRootValues.filter((root) => root >= xMin && root <= xMax);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Live graph of the quadratic equation" className="w-full">
      <defs><linearGradient id="quadratic-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.22" /><stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.01" /></linearGradient></defs>
      <rect x={pad.left} y={pad.top} width={plotWidth} height={plotHeight} rx="12" fill="currentColor" className="text-slate-50 dark:text-slate-950" />
      {xTicks.map((tick, index) => <g key={`x-${index}`}><line x1={xFor(tick)} x2={xFor(tick)} y1={pad.top} y2={height - pad.bottom} stroke="currentColor" strokeDasharray="3 5" className="text-slate-200 dark:text-slate-800" /><text x={xFor(tick)} y={height - 19} textAnchor="middle" fontSize="10" fill="currentColor" className="text-slate-500">{formatQuadraticNumber(tick, 1)}</text></g>)}
      {yTicks.map((tick, index) => <g key={`y-${index}`}><line x1={pad.left} x2={width - pad.right} y1={yFor(tick)} y2={yFor(tick)} stroke="currentColor" strokeDasharray="3 5" className="text-slate-200 dark:text-slate-800" /><text x={pad.left - 10} y={yFor(tick) + 3} textAnchor="end" fontSize="10" fill="currentColor" className="text-slate-500">{formatQuadraticNumber(tick, 1)}</text></g>)}
      {hasZeroY && <line x1={pad.left} x2={width - pad.right} y1={yFor(0)} y2={yFor(0)} stroke="currentColor" strokeWidth="1.5" className="text-slate-500 dark:text-slate-400" />}
      {hasZeroX && <line x1={xFor(0)} x2={xFor(0)} y1={pad.top} y2={height - pad.bottom} stroke="currentColor" strokeWidth="1.5" className="text-slate-500 dark:text-slate-400" />}
      {hasZeroY && <path d={`${path} L ${xFor(points.at(-1)?.x ?? xMax)} ${yFor(0)} L ${xFor(points[0]?.x ?? xMin)} ${yFor(0)} Z`} fill="url(#quadratic-fill)" />}
      <path d={path} fill="none" stroke="#8b5cf6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {showRoots && rootsInFrame.map((root, index) => <g key={`root-${index}`}><circle cx={xFor(root)} cy={yFor(0)} r="5" fill="#10b981" stroke="white" strokeWidth="2" /><text x={xFor(root)} y={yFor(0) - 12} textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669">x{index + 1}</text></g>)}
      {showVertex && vertexInFrame && <g><circle cx={xFor(result.vertex.xValue)} cy={yFor(result.vertex.yValue)} r="6" fill="#f97316" stroke="white" strokeWidth="2" /><text x={xFor(result.vertex.xValue) + 9} y={yFor(result.vertex.yValue) - 10} fontSize="10" fontWeight="700" fill="#c2410c">Vertex</text></g>}
      {showYIntercept && xMin <= 0 && xMax >= 0 && c >= yMin && c <= yMax && <circle cx={xFor(0)} cy={yFor(c)} r="4.5" fill="#06b6d4" stroke="white" strokeWidth="2" />}
      <text x={width - pad.right} y={pad.top + 12} textAnchor="end" fontSize="10" fontWeight="700" fill="currentColor" className="text-slate-500">y = ax² + bx + c</text>
    </svg>
  );
}

async function copyText(value) {
  await navigator.clipboard.writeText(value);
}

export default function QuadraticEquation() {
  const [coefficients, setCoefficients] = useState({ a: "1", b: "-3", c: "2" });
  const [precision, setPrecision] = useState("6");
  const [plotCenter, setPlotCenter] = useState("0");
  const [plotRange, setPlotRange] = useState("6");
  const [resolution, setResolution] = useState("81");
  const [showSteps, setShowSteps] = useState(true);
  const [showRoots, setShowRoots] = useState(true);
  const [showVertex, setShowVertex] = useState(true);
  const [showYIntercept, setShowYIntercept] = useState(true);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const result = useMemo(() => calculateQuadratic(coefficients, Number(precision)), [coefficients, precision]);
  const numericCenter = Math.max(-100000, Math.min(100000, Number(plotCenter) || 0));
  const numericRange = Math.max(0.25, Math.min(100000, Number(plotRange) || 6));

  const updateCoefficient = (name, value) => setCoefficients((current) => ({ ...current, [name]: value }));
  const loadExample = (example) => setCoefficients(example);
  const handleReset = () => {
    setCoefficients({ a: "1", b: "-3", c: "2" });
    setPrecision("6");
    setPlotCenter("0");
    setPlotRange("6");
    setResolution("81");
    setShowSteps(true);
    setShowRoots(true);
    setShowVertex(true);
    setShowYIntercept(true);
  };
  const handleCopy = async () => {
    if (result.error) return;
    const lines = [
      `Equation: ${coefficients.a}x² + ${coefficients.b}x + ${coefficients.c} = 0`,
      `Discriminant: ${result.discriminant ?? "—"}`,
      result.exactSummary ? `Solution: ${result.exactSummary}` : "",
      ...(result.exactRoots || []).map((root, index) => `x${index + 1} = ${root}`),
      result.vertex ? `Vertex: (${formatQuadraticNumber(result.vertex.xValue, Number(precision))}, ${formatQuadraticNumber(result.vertex.yValue, Number(precision))})` : "",
      ...result.steps,
    ].filter(Boolean);
    try {
      await copyText(lines.join("\n"));
      toast.success("Equation solution copied.");
    } catch {
      toast.error("Clipboard access is unavailable in this browser.");
    }
  };

  const equationLabel = `${coefficients.a || "a"}x² ${Number(coefficients.b) < 0 ? "−" : "+"} ${Math.abs(Number(coefficients.b) || 0)}x ${Number(coefficients.c) < 0 ? "−" : "+"} ${Math.abs(Number(coefficients.c) || 0)} = 0`;
  return (
    <StudioPage
      title="Quadratic Equation Solver"
      description="Solve ax² + bx + c = 0 with exact rational or radical roots, the discriminant, vertex and intercepts. Follow the derivation as you edit coefficients, then explore the parabola with a responsive real-time graph."
      category="Calculator"
      href={TOOL_HREF}
      icon={Triangle}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className={`${STUDIO_CARD} p-4`}><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Equation</p><p className="mt-1 truncate text-lg font-extrabold text-slate-900 dark:text-white" title={equationLabel}>{equationLabel}</p><p className="mt-1 text-xs text-slate-500">Live coefficient model</p></div>
        <div className={`${STUDIO_CARD} p-4`}><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Discriminant · Δ</p><p className="mt-1 truncate text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">{result.discriminant !== undefined ? result.discriminant.toString() : result.kind === "linear" ? "Linear" : "—"}</p><p className="mt-1 text-xs text-slate-500">{result.kind === "quadratic" ? result.discriminant > 0n ? "Two real roots" : result.discriminant === 0n ? "One repeated root" : "Complex conjugates" : "Root classification"}</p></div>
        <div className={`${STUDIO_CARD} p-4`}><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Vertex</p><p className="mt-1 truncate text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">{result.vertex ? `(${formatQuadraticNumber(result.vertex.xValue, 3)}, ${formatQuadraticNumber(result.vertex.yValue, 3)})` : "—"}</p><p className="mt-1 text-xs text-slate-500">Parabola turning point</p></div>
        <div className={`${STUDIO_CARD} p-4`}><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Opening</p><p className="mt-1 text-xl font-extrabold capitalize text-slate-900 dark:text-white">{result.direction || "—"}</p><p className="mt-1 text-xs text-slate-500">{result.vertex ? `Axis x = ${formatQuadraticNumber(result.vertex.xValue, 3)}` : "Axis of symmetry"}</p></div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
        <StudioCard className="p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><SquareFunction className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Equation coefficients</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Change any coefficient to update the exact solution and graph.</p></div></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <CoefficientInput id="quadratic-a" label="Coefficient a" term="a" value={coefficients.a} onChange={(value) => updateCoefficient("a", value)} />
            <CoefficientInput id="quadratic-b" label="Coefficient b" term="b" value={coefficients.b} onChange={(value) => updateCoefficient("b", value)} />
            <CoefficientInput id="quadratic-c" label="Coefficient c" term="c" value={coefficients.c} onChange={(value) => updateCoefficient("c", value)} />
          </div>
          <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5 text-center font-mono text-base font-bold text-slate-700 dark:bg-slate-950 dark:text-slate-200">{equationLabel}</div>
          <p className="mt-2 text-xs leading-5 text-slate-500">Decimals up to 6 places are converted to exact scaled integers before solving. Each coefficient is limited to ±1,000,000.</p>

          <div className="mt-5"><p className={STUDIO_LABEL}>Explore examples</p><div className="flex flex-wrap gap-2"><button type="button" onClick={() => loadExample({ a: "1", b: "-3", c: "2" })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300">Two real roots</button><button type="button" onClick={() => loadExample({ a: "1", b: "-4", c: "4" })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300">Repeated root</button><button type="button" onClick={() => loadExample({ a: "1", b: "2", c: "5" })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300">Complex roots</button></div></div>

          {result.error && <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200"><CircleHelp className="mt-0.5 h-4 w-4 shrink-0" />{result.error}</div>}
          {result.kind === "linear" && <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200">Since a = 0, this is a linear equation. Its solution is still calculated exactly.</div>}
          {result.kind === "identity" && <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-800 dark:border-sky-900/50 dark:bg-sky-950/20 dark:text-sky-200">Every real number satisfies this identity.</div>}
          {result.kind === "no-solution" && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">A non-zero constant cannot equal zero, so there is no solution.</div>}

          <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button type="button" onClick={() => setIsAdvancedOpen((open) => !open)} aria-expanded={isAdvancedOpen} aria-controls="quadratic-options" className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Settings2 className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Graph & output controls</span><span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">Zoom, plot center, precision, and graph markers</span></span></span><ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${isAdvancedOpen ? "rotate-180" : ""}`} /></button>
            {isAdvancedOpen && <div id="quadratic-options" className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2">
              <div><label htmlFor="quadratic-plot-center" className={STUDIO_LABEL}>X-axis center</label><input id="quadratic-plot-center" type="number" step="any" value={plotCenter} onChange={(event) => setPlotCenter(event.target.value)} className={STUDIO_FIELD} /><p className="mt-1 text-xs text-slate-500">Recenter the graph window.</p></div>
              <div><label htmlFor="quadratic-plot-range" className={STUDIO_LABEL}>Half-width · x range</label><input id="quadratic-plot-range" type="number" min="0.25" max="100000" step="any" value={plotRange} onChange={(event) => setPlotRange(event.target.value)} className={STUDIO_FIELD} /><p className="mt-1 text-xs text-slate-500">Shows center ± this value.</p></div>
              <SelectField id="quadratic-precision" label="Root display precision" value={precision} onChange={setPrecision} options={[{ value: "3", label: "3 decimal places" }, { value: "4", label: "4 decimal places" }, { value: "6", label: "6 decimal places" }, { value: "8", label: "8 decimal places" }, { value: "10", label: "10 decimal places" }]} />
              <SelectField id="quadratic-resolution" label="Curve resolution" value={resolution} onChange={setResolution} options={[{ value: "41", label: "41 points · fast" }, { value: "81", label: "81 points · balanced" }, { value: "121", label: "121 points · smooth" }]} />
              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show root markers</span><span className="text-xs text-slate-500">Real x-intercepts</span></span><input type="checkbox" checked={showRoots} onChange={(event) => setShowRoots(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show vertex</span><span className="text-xs text-slate-500">Turning point of the curve</span></span><input type="checkbox" checked={showVertex} onChange={(event) => setShowVertex(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show y-intercept</span><span className="text-xs text-slate-500">Point where x = 0</span></span><input type="checkbox" checked={showYIntercept} onChange={(event) => setShowYIntercept(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show derivation</span><span className="text-xs text-slate-500">Display each solving step.</span></span><input type="checkbox" checked={showSteps} onChange={(event) => setShowSteps(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label>
            </div>}
          </div>

          <div className="mt-5 flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row"><button type="button" onClick={handleReset} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"><RefreshCw className="h-4 w-4" />Reset</button><button type="button" onClick={handleCopy} disabled={Boolean(result.error)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-purple-600 dark:hover:bg-purple-500"><Copy className="h-4 w-4" />Copy solution & working</button></div>
        </StudioCard>

        <section className="min-w-0 space-y-5">
          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800"><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-bold text-slate-900 dark:text-white">Exact solution</h2>{result.kind === "quadratic" && <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${result.discriminant < 0n ? "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"}`}>{result.discriminant < 0n ? "Complex roots" : result.discriminant === 0n ? "Repeated root" : "Two real roots"}</span>}</div><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{result.kind === "quadratic" ? `Discriminant Δ = ${result.discriminant}` : result.kind === "linear" ? "Reduced linear equation" : "Live equation analysis"}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">Exact arithmetic</span></div>

            {result.error ? <div role="alert" className="flex min-h-36 items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20"><CircleHelp className="h-5 w-5 shrink-0" />{result.error}</div> : <div className="space-y-4">
              {result.exactSummary && <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-lg font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white">{result.exactSummary}</div>}
              {result.exactRoots?.length > 0 && <div className="grid gap-3 sm:grid-cols-2">{result.exactRoots.map((root, index) => <div key={`${root}-${index}`} className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-950/60"><p className="text-[10px] font-bold uppercase tracking-wide text-purple-700 dark:text-purple-300">{result.kind === "linear" ? "Linear root" : result.exactRoots.length === 1 ? "Repeated root" : `Exact root x${index + 1}`}</p><p className="mt-2 break-all font-mono text-lg font-bold text-slate-900 dark:text-white">{root}</p><p className="mt-1 text-xs text-slate-500">≈ {typeof result.approximateRoots[index] === "object" ? `${formatQuadraticNumber(result.approximateRoots[index].real, Number(precision))} ${result.approximateRoots[index].imaginary < 0 ? "−" : "+"} ${formatQuadraticNumber(Math.abs(result.approximateRoots[index].imaginary), Number(precision))}i` : formatQuadraticNumber(result.approximateRoots[index], Number(precision))}</p></div>)}</div>}
              {result.kind === "quadratic" && result.discriminant < 0n && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-100">The parabola does not cross the real x-axis. The exact conjugate roots are shown in complex form.</div>}
              {result.kind === "quadratic" && <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Axis of symmetry</p><p className="mt-1 font-mono font-bold text-slate-900 dark:text-white">x = {result.vertex && `${result.vertex.x.n}${result.vertex.x.d === 1n ? "" : `/${result.vertex.x.d}`}`}</p></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Vertex (exact)</p><p className="mt-1 break-all font-mono text-xs font-bold text-slate-900 dark:text-white">({result.vertex.x.n}{result.vertex.x.d === 1n ? "" : `/${result.vertex.x.d}`}, {result.vertex.y.n}{result.vertex.y.d === 1n ? "" : `/${result.vertex.y.d}`})</p></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Y-intercept</p><p className="mt-1 font-mono font-bold text-slate-900 dark:text-white">(0, {formatQuadraticNumber(result.numeric.c, Number(precision))})</p></div></div>}
            </div>}
          </StudioCard>

          <StudioCard className="min-w-0 p-4 sm:p-5"><div className="mb-2 flex flex-wrap items-start justify-between gap-2"><div><div className="flex items-center gap-2"><Activity className="h-4 w-4 text-purple-600 dark:text-purple-300" /><h3 className="text-sm font-bold text-slate-900 dark:text-white">Live parabola</h3></div><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Recenter or zoom the graph window with the controls.</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${result.direction === "upward" ? "bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300" : "bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300"}`}>{result.direction ? `${result.direction} opening` : result.kind || "Awaiting coefficients"}</span></div><div className="overflow-hidden">{!result.error && <ParabolaGraph result={result} center={numericCenter} range={numericRange} resolution={resolution} showRoots={showRoots} showVertex={showVertex} showYIntercept={showYIntercept} />}</div><div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] font-bold text-slate-500"><span className="text-purple-600">● Parabola</span>{showRoots && <span className="text-emerald-600">● Roots</span>}{showVertex && <span className="text-orange-600">● Vertex</span>}{showYIntercept && <span className="text-cyan-600">● Y-intercept</span>}</div></StudioCard>

          {!result.error && showSteps && <StudioCard className="p-5 sm:p-6"><div className="mb-4 flex items-center gap-2"><Sparkles className="h-4 w-4 text-purple-500" /><h3 className="text-sm font-bold text-slate-900 dark:text-white">Solution, step by step</h3></div><ol className="space-y-3">{result.steps.map((step, index) => <li key={`${index}-${step}`} className="flex items-start gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 text-[10px] font-black text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">{index + 1}</span><p className="pt-0.5 text-sm leading-6 text-slate-700 dark:text-slate-300">{step}</p></li>)}</ol></StudioCard>}
        </section>
      </div>

      <StudioCard className="p-5 sm:p-6"><div className="flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Focus className="h-5 w-5" /></div><div><h2 className="font-bold text-slate-900 dark:text-white">Discriminant quick guide</h2><div className="mt-2 grid gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300 sm:grid-cols-3"><p><strong>Δ &gt; 0:</strong> two distinct real roots; the parabola crosses the x-axis twice.</p><p><strong>Δ = 0:</strong> one repeated real root; the vertex touches the x-axis.</p><p><strong>Δ &lt; 0:</strong> a pair of exact complex roots; the parabola has no real x-intercepts.</p></div></div></div></StudioCard>
    </StudioPage>
  );
}
