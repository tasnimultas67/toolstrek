"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, Copy, RefreshCw, Scale, Settings2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import StudioPage from "../StudioPage";
import { NumberField, SelectField, STUDIO_FIELD, STUDIO_LABEL, StudioCard, StudioStat } from "../StudioUI";
import { simplifyRatio, solveProportion } from "./ratioMath";

const TOOL_HREF = "/tools/ratio-proportion-calculator";
const VARIABLES = [
  { key: "a", label: "A · first quantity" },
  { key: "b", label: "B · second quantity" },
  { key: "c", label: "C · matching quantity" },
  { key: "d", label: "D · proportional result" },
];

function ProportionDiagram({ result, leftLabel, rightLabel }) {
  const width = 420;
  const start = 24;
  const barWidth = 372;
  const share = (first, second) => first >= second ? 1 / (1 + second / first) : (first / second) / (1 + first / second);
  const leftRatio = share(result.values.a, result.values.b);
  const rightRatio = share(result.values.c, result.values.d);
  const bars = [
    { y: 58, ratio: leftRatio, label: leftLabel, first: result.values.a, second: result.values.b },
    { y: 139, ratio: rightRatio, label: rightLabel, first: result.values.c, second: result.values.d },
  ];
  return <svg viewBox={`0 0 ${width} 210`} role="img" aria-label="Visual comparison of the two ratios in the proportion" className="w-full">
    {bars.map((bar, index) => <g key={index}><text x={start} y={bar.y - 14} fontSize="11" fontWeight="700" fill="#64748b">{bar.label}</text><rect x={start} y={bar.y} width={barWidth * bar.ratio} height="24" rx="7" fill="#7c3aed" /><path d={`M ${start + barWidth * bar.ratio} ${bar.y} h ${barWidth * (1 - bar.ratio) - 7} a 7 7 0 0 1 7 7 v 10 a 7 7 0 0 1 -7 7 h ${-(barWidth * (1 - bar.ratio) - 7)} Z`} fill="#c4b5fd" /><text x={start + (barWidth * bar.ratio) / 2} y={bar.y + 16} textAnchor="middle" fontSize="10" fontWeight="700" fill="white">{bar.first}</text><text x={start + barWidth * (bar.ratio + (1 - bar.ratio) / 2)} y={bar.y + 16} textAnchor="middle" fontSize="10" fontWeight="700" fill="#4c1d95">{bar.second}</text><text x={start} y={bar.y + 41} fontSize="9" fill="#94a3b8">{bar.first} : {bar.second}</text></g>)}
    <text x="210" y="202" textAnchor="middle" fontSize="10" fill="#64748b">Segment widths show the share of each pair</text>
  </svg>;
}

const format = (value, places) => Number.isFinite(value) ? value.toLocaleString("en-US", { maximumFractionDigits: places }) : "—";

export default function RatioProportionCalculator() {
  const [unknown, setUnknown] = useState("d");
  const [values, setValues] = useState({ a: "3", b: "4", c: "6", d: "8" });
  const [leftLabel, setLeftLabel] = useState("First pair");
  const [rightLabel, setRightLabel] = useState("Second pair");
  const [tolerance, setTolerance] = useState("0.5");
  const [precision, setPrecision] = useState("4");
  const [showCrossProducts, setShowCrossProducts] = useState(true);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const result = useMemo(() => solveProportion(values, unknown), [values, unknown]);
  const places = Math.max(0, Math.min(10, Number(precision) || 0));
  const simplifiedLeft = !result.error ? simplifyRatio(result.rationalValues.a, result.rationalValues.b) : null;
  const simplifiedRight = !result.error ? simplifyRatio(result.rationalValues.c, result.rationalValues.d) : null;
  const toleranceValue = Math.max(0, Number(tolerance) || 0) / 100;
  const equivalent = !result.error && result.relativeDifference <= toleranceValue;
  const setValue = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const reset = () => { setUnknown("d"); setValues({ a: "3", b: "4", c: "6", d: "8" }); setLeftLabel("First pair"); setRightLabel("Second pair"); setTolerance("0.5"); setPrecision("4"); setShowCrossProducts(true); };
  const report = result.error ? result.error : `Proportion: ${result.values.a} : ${result.values.b} = ${result.values.c} : ${result.values.d}\nSolved ${unknown.toUpperCase()} = ${format(result.values[unknown], places)}\nSimplified ratios: ${simplifiedLeft.a} : ${simplifiedLeft.b} and ${simplifiedRight.a} : ${simplifiedRight.b}\nScale factor: ${format(result.scaleFactor, places)}\nCross products: ${format(result.crossLeft, places)} and ${format(result.crossRight, places)}\nEquivalent within tolerance: ${equivalent ? "yes" : "no"}`;
  const copy = async () => { try { await navigator.clipboard.writeText(report); toast.success("Proportion analysis copied."); } catch { toast.error("Clipboard access is unavailable in this browser."); } };

  return <StudioPage title="Ratio & Proportion Calculator" description="Solve a:b = c:d for any missing term, simplify both ratios, compare cross-products, and see how the two proportions line up in a live visual." category="Calculator" href={TOOL_HREF} icon={Scale} badge="Proportion Analysis Studio">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StudioStat label="Missing value" value={result.error ? "—" : `${unknown.toUpperCase()} = ${format(result.values[unknown], places)}`} detail="Solved from the other three terms" icon={Scale} /><StudioStat label="First ratio · simplified" value={result.error ? "—" : `${simplifiedLeft.a} : ${simplifiedLeft.b}`} detail={leftLabel} icon={ArrowLeftRight} /><StudioStat label="Second ratio · simplified" value={result.error ? "—" : `${simplifiedRight.a} : ${simplifiedRight.b}`} detail={rightLabel} icon={ArrowLeftRight} /><StudioStat label="Proportion check" value={result.error ? "—" : equivalent ? "Equivalent" : "Outside tolerance"} detail={`Allowed difference: ${tolerance}%`} icon={Sparkles} /></div>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,.88fr)_minmax(0,1.12fr)]">
      <StudioCard className="p-5 sm:p-6"><div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Scale className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Solve a proportion</h2><p className="mt-1 text-sm leading-6 text-slate-500">Enter three positive terms and choose which value to find.</p></div></div>
        <div className="rounded-2xl bg-slate-50 p-4 text-center font-mono text-lg font-extrabold text-slate-900 dark:bg-slate-950 dark:text-white sm:text-2xl">A : B = C : D</div>
        <div className="mt-4"><SelectField id="ratio-unknown" label="Solve for" value={unknown} onChange={setUnknown} options={VARIABLES.map(({ key, label }) => ({ value: key, label }))} /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">{VARIABLES.map(({ key, label }) => <div key={key}><label htmlFor={`ratio-${key}`} className={STUDIO_LABEL}>{label}{key === unknown ? " · solved" : ""}</label><input id={`ratio-${key}`} type="number" min="0" step="any" value={key === unknown ? (result.error ? "" : result.values[key]) : values[key]} disabled={key === unknown} onChange={(event) => setValue(key, event.target.value)} className={`${STUDIO_FIELD} font-mono tabular-nums disabled:bg-purple-50 disabled:font-bold disabled:text-purple-800 dark:disabled:bg-purple-950/30 dark:disabled:text-purple-200`} /></div>)}</div>
        {result.error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{result.error}</p>}
        <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-700"><button type="button" onClick={() => setAdvancedOpen((open) => !open)} aria-expanded={advancedOpen} className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Settings2 className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Comparison settings</span><span className="mt-0.5 block text-xs text-slate-500">Customize labels, tolerance and decimal display.</span></span></span><span className="text-xs font-bold text-purple-700 dark:text-purple-300">{advancedOpen ? "Hide" : "Adjust"}</span></button>{advancedOpen && <div className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2"><div><label htmlFor="ratio-left-label" className={STUDIO_LABEL}>First pair label</label><input id="ratio-left-label" value={leftLabel} maxLength="32" onChange={(event) => setLeftLabel(event.target.value)} className={STUDIO_FIELD} /></div><div><label htmlFor="ratio-right-label" className={STUDIO_LABEL}>Second pair label</label><input id="ratio-right-label" value={rightLabel} maxLength="32" onChange={(event) => setRightLabel(event.target.value)} className={STUDIO_FIELD} /></div><NumberField id="ratio-tolerance" label="Equivalence tolerance" value={tolerance} onChange={setTolerance} min="0" max="100" step="any" unit="%" /><NumberField id="ratio-precision" label="Decimal places" value={precision} onChange={setPrecision} min="0" max="10" step="1" /><label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show cross-products</span><span className="text-xs text-slate-500">Display the equality check.</span></span><input type="checkbox" checked={showCrossProducts} onChange={(event) => setShowCrossProducts(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label></div>}</div>
        <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800"><button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"><RefreshCw className="h-4 w-4" />Reset</button><button type="button" onClick={copy} disabled={Boolean(result.error)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 dark:bg-purple-600"><Copy className="h-4 w-4" />Copy solution</button></div>
      </StudioCard>

      <div className="space-y-6"><StudioCard className="p-5 sm:p-6"><div className="mb-2 flex items-start justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900 dark:text-white">Proportion diagram</h2><p className="mt-1 text-xs text-slate-500">Each bar compares the relative share of its two terms.</p></div><Scale className="h-5 w-5 text-purple-500" /></div>{result.error ? <div className="flex h-44 items-center justify-center text-sm text-slate-500">Enter three positive terms to draw the comparison.</div> : <ProportionDiagram result={result} leftLabel={leftLabel || "First pair"} rightLabel={rightLabel || "Second pair"} />}</StudioCard>
        <StudioCard className="p-5 sm:p-6"><h2 className="text-base font-bold text-slate-900 dark:text-white">Working and checks</h2>{result.error ? <p className="mt-2 text-sm text-slate-500">A valid proportion will show its working here.</p> : <div className="mt-3 space-y-2 text-sm leading-6 text-slate-600 dark:text-slate-300"><p>Start with <span className="font-mono font-bold">A × D = B × C</span>.</p><p>Substitute the known terms: <span className="font-mono font-bold">{unknown.toUpperCase()} = {report.match(/Solved .*$/m)?.[0]?.split(" = ")[1]}</span>, then simplify each pair by its greatest common factor.</p>{showCrossProducts && <div className="grid gap-2 rounded-xl bg-slate-50 p-3 font-mono text-xs dark:bg-slate-950 sm:grid-cols-2"><p>A × D = {format(result.crossLeft, places)}</p><p>B × C = {format(result.crossRight, places)}</p></div>}<p className={`rounded-xl p-3 text-xs font-semibold ${equivalent ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200" : "bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-200"}`}>{equivalent ? "The two ratios match within your chosen tolerance." : "The two ratios differ more than your selected tolerance."}</p></div>}<div className="mt-4 rounded-xl bg-purple-50 p-3 text-xs leading-5 text-purple-900 dark:bg-purple-950/20 dark:text-purple-200"><strong>Where it helps:</strong> resize recipes, compare mixtures, scale maps, and solve equivalent rates.</div></StudioCard></div>
    </div>
  </StudioPage>;
}
