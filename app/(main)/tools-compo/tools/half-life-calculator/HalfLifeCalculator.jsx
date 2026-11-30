"use client";

import { useMemo, useState } from "react";
import { Activity, Copy, Radiation, RefreshCw, Settings2, Sparkles, TimerReset } from "lucide-react";
import { toast } from "sonner";
import StudioPage from "../StudioPage";
import { NumberField, SelectField, STUDIO_FIELD, STUDIO_LABEL, StudioCard, StudioStat } from "../StudioUI";
import { calculateHalfLife, TIME_UNITS } from "./halfLifeMath";

const TOOL_HREF = "/tools/half-life-calculator";
const TIME_OPTIONS = Object.entries(TIME_UNITS).map(([value, unit]) => ({ value, label: unit.label }));
const format = (value, places) => Number.isFinite(value) ? value.toLocaleString("en-US", { maximumFractionDigits: places }) : "—";

function DecayChart({ result, precision }) {
  const width = 720;
  const height = 260;
  const pad = { left: 58, right: 20, top: 22, bottom: 42 };
  const maxTime = Math.max(result.elapsedInOutputUnit, result.halfLifeInOutputUnit * 3, Number.EPSILON);
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  const xFor = (time) => pad.left + (time / maxTime) * plotWidth;
  const yFor = (percent) => pad.top + ((100 - percent) / 100) * plotHeight;
  const points = Array.from({ length: 121 }, (_, index) => {
    const time = (maxTime * index) / 120;
    const percent = 100 * (0.5 ** (time / result.halfLifeInOutputUnit));
    return { time, percent };
  });
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"} ${xFor(point.time).toFixed(2)} ${yFor(point.percent).toFixed(2)}`).join(" ");
  const currentX = xFor(result.elapsedInOutputUnit);
  const targetPercent = result.target === null ? null : (result.target / result.initial) * 100;
  const xTicks = [0, maxTime / 2, maxTime];
  const yTicks = [0, 25, 50, 75, 100];
  return <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Exponential decay curve showing the amount remaining over time" className="w-full">
    {yTicks.map((value) => <g key={value}><line x1={pad.left} x2={width - pad.right} y1={yFor(value)} y2={yFor(value)} stroke="#e2e8f0" strokeDasharray="4 5" /><text x={pad.left - 9} y={yFor(value) + 3} textAnchor="end" fontSize="9" fill="#64748b">{value}%</text></g>)}
    {xTicks.map((value, index) => <g key={index}><line x1={xFor(value)} x2={xFor(value)} y1={pad.top} y2={height - pad.bottom} stroke="#e2e8f0" strokeDasharray="4 5" /><text x={xFor(value)} y={height - 13} textAnchor="middle" fontSize="9" fill="#64748b">{format(value, precision)} {result.resultUnit}</text></g>)}
    {targetPercent !== null && targetPercent > 0 && targetPercent <= 100 && <line x1={pad.left} x2={width - pad.right} y1={yFor(targetPercent)} y2={yFor(targetPercent)} stroke="#f59e0b" strokeDasharray="5 4" />}
    <path d={path} fill="none" stroke="#7c3aed" strokeWidth="3" strokeLinecap="round" />
    <line x1={currentX} x2={currentX} y1={pad.top} y2={height - pad.bottom} stroke="#0f766e" strokeDasharray="4 4" strokeWidth="1.5" />
    <circle cx={currentX} cy={yFor(result.percentRemaining)} r="6" fill="#0f766e" stroke="white" strokeWidth="2" />
    <text x={Math.min(width - pad.right - 4, currentX + 8)} y={Math.max(pad.top + 12, yFor(result.percentRemaining) - 10)} fontSize="10" fontWeight="700" fill="#0f766e">Now · {format(result.percentRemaining, precision)}%</text>
  </svg>;
}

export default function HalfLifeCalculator() {
  const [initial, setInitial] = useState("100");
  const [amountUnit, setAmountUnit] = useState("g");
  const [halfLife, setHalfLife] = useState("8");
  const [halfLifeUnit, setHalfLifeUnit] = useState("h");
  const [elapsed, setElapsed] = useState("4");
  const [elapsedUnit, setElapsedUnit] = useState("h");
  const [resultUnit, setResultUnit] = useState("h");
  const [target, setTarget] = useState("25");
  const [precision, setPrecision] = useState("3");
  const [showGraph, setShowGraph] = useState(true);
  const [showDecayed, setShowDecayed] = useState(true);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const result = useMemo(() => calculateHalfLife({ initial, halfLife, halfLifeUnit, elapsed, elapsedUnit, resultUnit, target }), [initial, halfLife, halfLifeUnit, elapsed, elapsedUnit, resultUnit, target]);
  const places = Math.max(0, Math.min(8, Number(precision) || 0));
  const timeLabel = TIME_UNITS[resultUnit]?.label.split(" · ")[0].toLowerCase() || resultUnit;
  const reset = () => { setInitial("100"); setAmountUnit("g"); setHalfLife("8"); setHalfLifeUnit("h"); setElapsed("4"); setElapsedUnit("h"); setResultUnit("h"); setTarget("25"); setPrecision("3"); setShowGraph(true); setShowDecayed(true); };
  const report = result.error ? result.error : `Initial amount: ${format(result.initial, places)} ${amountUnit}\nAfter ${elapsed} ${TIME_UNITS[elapsedUnit].label.toLowerCase()}: ${format(result.remaining, places)} ${amountUnit} remains (${format(result.percentRemaining, places)}%)\nDecayed: ${format(result.decayed, places)} ${amountUnit}\nHalf-lives passed: ${format(result.halfLivesPassed, places)}\nDecay constant: ${format(result.decayConstant, places)} per ${timeLabel}\n${result.timeToTarget === null ? "" : `Time to reach ${target} ${amountUnit}: ${Number.isFinite(result.timeToTarget) ? `${format(result.timeToTarget, places)} ${timeLabel}` : "no finite time"}`}`;
  const copy = async () => { try { await navigator.clipboard.writeText(report); toast.success("Decay analysis copied."); } catch { toast.error("Clipboard access is unavailable in this browser."); } };

  return <StudioPage title="Half Life Calculator" description="Model exponential decay for a custom material, medication, signal or population. Convert time units, calculate remaining and decayed amounts, estimate time to a target, and inspect the curve." category="Calculator" href={TOOL_HREF} icon={Radiation} badge="Exponential Decay Studio">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StudioStat label="Remaining amount" value={result.error ? "—" : `${format(result.remaining, places)} ${amountUnit}`} detail="At the selected elapsed time" icon={Activity} /><StudioStat label="Remaining fraction" value={result.error ? "—" : `${format(result.percentRemaining, places)}%`} detail={result.error ? "Check the inputs" : `${format(result.halfLivesPassed, places)} half-lives elapsed`} icon={Sparkles} /><StudioStat label="Decayed amount" value={result.error || !showDecayed ? "—" : `${format(result.decayed, places)} ${amountUnit}`} detail="Initial less remaining" icon={Radiation} /><StudioStat label="Decay constant" value={result.error ? "—" : `${format(result.decayConstant, places)} / ${resultUnit}`} detail="λ = ln(2) ÷ half-life" icon={TimerReset} /></div>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
      <StudioCard className="p-5 sm:p-6"><div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Radiation className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Set the decay conditions</h2><p className="mt-1 text-sm leading-6 text-slate-500">Use any consistent amount unit. Time values can each use different units.</p></div></div>
        <div className="grid gap-4 sm:grid-cols-2"><NumberField id="half-life-initial" label="Initial amount" value={initial} onChange={setInitial} min="0" step="any" /><div><label htmlFor="half-life-amount-unit" className={STUDIO_LABEL}>Amount unit</label><input id="half-life-amount-unit" value={amountUnit} maxLength="12" onChange={(event) => setAmountUnit(event.target.value)} className={STUDIO_FIELD} placeholder="g, mg, Bq…" /></div></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2"><NumberField id="half-life-period" label="Half-life" value={halfLife} onChange={setHalfLife} min="0" step="any" /><SelectField id="half-life-period-unit" label="Half-life unit" value={halfLifeUnit} onChange={setHalfLifeUnit} options={TIME_OPTIONS} /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2"><NumberField id="half-life-elapsed" label="Elapsed time" value={elapsed} onChange={setElapsed} min="0" step="any" /><SelectField id="half-life-elapsed-unit" label="Elapsed-time unit" value={elapsedUnit} onChange={setElapsedUnit} options={TIME_OPTIONS} /></div>
        {result.error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{result.error}</p>}
        <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-700"><button type="button" onClick={() => setAdvancedOpen((open) => !open)} aria-expanded={advancedOpen} className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Settings2 className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Target, graph & precision</span><span className="mt-0.5 block text-xs text-slate-500">Calculate a target time and control the chart.</span></span></span><span className="text-xs font-bold text-purple-700 dark:text-purple-300">{advancedOpen ? "Hide" : "Adjust"}</span></button>{advancedOpen && <div className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2"><NumberField id="half-life-target" label="Target remaining amount" value={target} onChange={setTarget} min="0" step="any" unit={amountUnit} help="Set to zero to show that exact zero is only approached asymptotically." /><SelectField id="half-life-output-unit" label="Result time unit" value={resultUnit} onChange={setResultUnit} options={TIME_OPTIONS} /><NumberField id="half-life-precision" label="Decimal places" value={precision} onChange={setPrecision} min="0" max="8" step="1" /><label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show decay graph</span><span className="text-xs text-slate-500">Plot amount against elapsed time.</span></span><input type="checkbox" checked={showGraph} onChange={(event) => setShowGraph(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label><label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show decayed amount</span><span className="text-xs text-slate-500">Display the difference from the start.</span></span><input type="checkbox" checked={showDecayed} onChange={(event) => setShowDecayed(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label></div>}</div>
        <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800"><button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"><RefreshCw className="h-4 w-4" />Reset</button><button type="button" onClick={copy} disabled={Boolean(result.error)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 dark:bg-purple-600"><Copy className="h-4 w-4" />Copy analysis</button></div>
      </StudioCard>

      <div className="space-y-6">{showGraph && <StudioCard className="p-5 sm:p-6"><div className="mb-3 flex items-center justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900 dark:text-white">Decay curve</h2><p className="mt-1 text-xs text-slate-500">Current time is marked; the dotted line shows your target.</p></div><Activity className="h-5 w-5 text-purple-500" /></div>{result.error ? <div className="flex h-48 items-center justify-center text-sm text-slate-500">Valid inputs are needed to graph decay.</div> : <DecayChart result={result} precision={places} />}</StudioCard>}
        <StudioCard className="p-5 sm:p-6"><h2 className="text-base font-bold text-slate-900 dark:text-white">Formula and interpretation</h2><p className="mt-3 rounded-xl bg-slate-50 p-3 font-mono text-sm text-slate-700 dark:bg-slate-950 dark:text-slate-200">N(t) = N₀ × (1/2)^(t ÷ T½)</p><div className="mt-3 grid gap-3 text-xs leading-5 text-slate-600 dark:text-slate-300 sm:grid-cols-2"><p><strong>N₀</strong> is the starting amount. <strong>t</strong> is elapsed time. <strong>T½</strong> is one half-life duration.</p><p>After one half-life, half remains; after two, one quarter remains. The model approaches zero without reaching it at finite time.</p></div>{result.error ? <p className="mt-3 text-xs text-slate-500">Enter positive initial amount and half-life values to calculate a target crossing.</p> : result.timeToTarget !== null && <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">{Number.isFinite(result.timeToTarget) ? `Time to reach ${target} ${amountUnit}: ${format(result.timeToTarget, places)} ${timeLabel}` : `An amount of exactly zero ${amountUnit} is approached but never reached in finite time.`}</p>}<p className="mt-3 text-[11px] leading-5 text-slate-500">This is an ideal exponential-decay model. Real-world half-life values and units should come from the relevant measurement or reference source.</p></StudioCard></div>
    </div>
  </StudioPage>;
}
