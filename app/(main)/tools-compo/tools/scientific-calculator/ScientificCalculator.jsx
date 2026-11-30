"use client";

import { useMemo, useState } from "react";
import { Activity, Calculator, ChartNoAxesCombined, Copy, History, RefreshCw, Settings2, Sigma, Sparkles } from "lucide-react";
import { toast } from "sonner";
import StudioPage from "../StudioPage";
import { NumberField, STUDIO_FIELD, STUDIO_LABEL, StudioCard, StudioStat } from "../StudioUI";
import { evaluateExpression, formatScientificResult } from "./scientificMath";

const TOOL_HREF = "/tools/scientific-calculator";
const KEYS = [
  { label: "sin", insert: "sin(" }, { label: "cos", insert: "cos(" }, { label: "tan", insert: "tan(" }, { label: "√", insert: "sqrt(" }, { label: "ln", insert: "ln(" },
  { label: "(", insert: "(" }, { label: ")", insert: ")" }, { label: "π", insert: "pi" }, { label: "e", insert: "e" }, { label: "xʸ", insert: "^" },
  { label: "AC", action: "clear" }, { label: "⌫", action: "backspace" }, { label: "%", insert: "%" }, { label: "!", insert: "!" }, { label: "÷", insert: "/" },
  { label: "7", insert: "7" }, { label: "8", insert: "8" }, { label: "9", insert: "9" }, { label: "×", insert: "*" }, { label: "−", insert: "-" },
  { label: "4", insert: "4" }, { label: "5", insert: "5" }, { label: "6", insert: "6" }, { label: "+", insert: "+" }, { label: "Ans", insert: "ans" },
  { label: "1", insert: "1" }, { label: "2", insert: "2" }, { label: "3", insert: "3" }, { label: ".", insert: "." }, { label: "x", insert: "x" },
  { label: "0", insert: "0" }, { label: "00", insert: "00" }, { label: "log", insert: "log(" }, { label: "exp", insert: "exp(" }, { label: "=", action: "equals" },
];

function FunctionGraph({ expression, angleMode, ans, minX, maxX, precision }) {
  const width = 720;
  const height = 280;
  const pad = { top: 20, right: 20, bottom: 38, left: 54 };
  const left = Number(minX);
  const right = Number(maxX);
  if (!Number.isFinite(left) || !Number.isFinite(right) || right <= left) return <div className="flex h-48 items-center justify-center text-sm text-rose-600">Graph range end must be greater than its start.</div>;
  const samples = Array.from({ length: 181 }, (_, index) => {
    const x = left + ((right - left) * index) / 180;
    const parsed = evaluateExpression(expression, { angleMode, ans, x });
    return parsed.error ? { x, y: null } : { x, y: parsed.value };
  });
  const visible = samples.filter((point) => Number.isFinite(point.y) && Math.abs(point.y) < 1e12);
  if (visible.length < 2) return <div className="flex h-48 items-center justify-center text-sm text-slate-500">This expression has too few real values in the selected range.</div>;
  let yMin = Math.min(...visible.map((point) => point.y));
  let yMax = Math.max(...visible.map((point) => point.y));
  if (yMax === yMin) { yMin -= 1; yMax += 1; }
  const verticalPadding = (yMax - yMin) * 0.08;
  yMin -= verticalPadding;
  yMax += verticalPadding;
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  const xFor = (value) => pad.left + ((value - left) / (right - left)) * plotWidth;
  const yFor = (value) => pad.top + ((yMax - value) / (yMax - yMin)) * plotHeight;
  let path = "";
  let lastPoint = null;
  samples.forEach((point) => {
    if (!Number.isFinite(point.y) || Math.abs(point.y) > 1e12) { lastPoint = null; return; }
    if (lastPoint && Math.abs(point.y - lastPoint.y) > (yMax - yMin) * 0.55) path += ` M ${xFor(point.x)} ${yFor(point.y)}`;
    else path += `${lastPoint ? " L" : " M"} ${xFor(point.x)} ${yFor(point.y)}`;
    lastPoint = point;
  });
  const yTicks = Array.from({ length: 5 }, (_, index) => yMin + ((yMax - yMin) * index) / 4);
  const zeroY = yMin <= 0 && yMax >= 0;
  const zeroX = left <= 0 && right >= 0;
  return <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Graph of ${expression} from x ${left} to ${right}`} className="w-full">
    {yTicks.map((value, index) => <g key={index}><line x1={pad.left} x2={width - pad.right} y1={yFor(value)} y2={yFor(value)} stroke="#e2e8f0" strokeDasharray="4 5" /><text x={pad.left - 8} y={yFor(value) + 3} textAnchor="end" fontSize="9" fill="#64748b">{formatScientificResult(value, precision)}</text></g>)}
    {zeroY && <line x1={pad.left} x2={width - pad.right} y1={yFor(0)} y2={yFor(0)} stroke="#94a3b8" strokeWidth="1.4" />}{zeroX && <line x1={xFor(0)} x2={xFor(0)} y1={pad.top} y2={height - pad.bottom} stroke="#94a3b8" strokeWidth="1.4" />}
    <path d={path} fill="none" stroke="#7c3aed" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <text x={pad.left} y={height - 10} fontSize="9" fill="#64748b">x = {left}</text><text x={width - pad.right} y={height - 10} textAnchor="end" fontSize="9" fill="#64748b">x = {right}</text>
  </svg>;
}

export default function ScientificCalculator() {
  const [expression, setExpression] = useState("sin(30) + 4^2");
  const [angleMode, setAngleMode] = useState("deg");
  const [precision, setPrecision] = useState("10");
  const [ans, setAns] = useState(0);
  const [memory, setMemory] = useState(0);
  const [history, setHistory] = useState([]);
  const [minX, setMinX] = useState("-10");
  const [maxX, setMaxX] = useState("10");
  const [showGraph, setShowGraph] = useState(true);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const result = useMemo(() => evaluateExpression(expression, { angleMode, ans }), [expression, angleMode, ans]);
  const places = Math.max(1, Math.min(14, Number(precision) || 10));
  const graphEnabled = /\bx\b/iu.test(expression);

  const insert = (token) => setExpression((current) => `${current}${token}`);
  const handleKey = (key) => {
    if (key.action === "clear") setExpression("");
    else if (key.action === "backspace") setExpression((current) => current.slice(0, -1));
    else if (key.action === "equals") handleEquals();
    else insert(key.insert);
  };
  const handleEquals = () => {
    const calculation = evaluateExpression(expression, { angleMode, ans });
    if (calculation.error) { toast.error(calculation.error); return; }
    setAns(calculation.value);
    setHistory((current) => [{ expression, value: calculation.value, angleMode }, ...current].slice(0, 12));
  };
  const reset = () => { setExpression(""); setAngleMode("deg"); setPrecision("10"); setAns(0); setMemory(0); setHistory([]); setMinX("-10"); setMaxX("10"); setShowGraph(true); };
  const copy = async () => { if (result.error) return; try { await navigator.clipboard.writeText(formatScientificResult(result.value, places)); toast.success("Result copied."); } catch { toast.error("Clipboard access is unavailable in this browser."); } };
  const addMemory = (sign = 1) => { if (!result.error) setMemory((current) => current + result.value * sign); };

  return <StudioPage title="Scientific Calculator" description="Evaluate scientific expressions in your browser with trigonometric functions, powers, logarithms, factorials, constants, memory, calculation history and an optional live function plot." category="Calculator" href={TOOL_HREF} icon={Calculator} badge="Scientific Computing Studio">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StudioStat label="Live result" value={result.error ? "—" : formatScientificResult(result.value, places)} detail={result.error ? "Check the expression" : `${angleMode.toUpperCase()} mode · ${places} significant digits`} icon={Sigma} /><StudioStat label="Stored answer" value={formatScientificResult(ans, places)} detail="Available with the Ans key" icon={Activity} /><StudioStat label="Memory" value={formatScientificResult(memory, places)} detail="M+ and M− use the live result" icon={Sparkles} /><StudioStat label="History" value={`${history.length} / 12`} detail="Recent evaluated expressions" icon={History} /></div>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)]">
      <StudioCard className="p-5 sm:p-6"><div className="mb-5 flex items-start justify-between gap-3"><div className="flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Calculator className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Expression workspace</h2><p className="mt-1 text-sm text-slate-500">Use the keypad or type a supported expression.</p></div></div><button type="button" onClick={() => setAngleMode((current) => current === "deg" ? "rad" : "deg")} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">{angleMode.toUpperCase()}</button></div>
        <label htmlFor="scientific-expression" className={STUDIO_LABEL}>Expression</label><input id="scientific-expression" value={expression} onChange={(event) => setExpression(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") handleEquals(); }} className={`${STUDIO_FIELD} font-mono text-base`} spellCheck="false" placeholder="sin(30) + sqrt(16)" />
        <div aria-live="polite" className="mt-3 min-h-16 rounded-2xl bg-slate-950 px-4 py-3 text-right"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Result</p><p className="mt-1 break-all font-mono text-xl font-extrabold text-white sm:text-2xl">{result.error ? "—" : formatScientificResult(result.value, places)}</p></div>
        {result.error && expression && <p role="status" className="mt-2 text-xs text-amber-700 dark:text-amber-300">{result.error}</p>}
        <div className="mt-4 grid grid-cols-5 gap-2">{KEYS.map((key, index) => <button key={`${key.label}-${index}`} type="button" onClick={() => handleKey(key)} className={`min-h-11 rounded-xl border text-sm font-bold transition active:scale-[.98] ${key.action === "equals" ? "border-purple-700 bg-purple-700 text-white hover:bg-purple-800" : key.action === "clear" || key.action === "backspace" ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200" : /^[0-9.]$/u.test(key.label) ? "border-slate-200 bg-white text-slate-800 hover:border-purple-300 hover:bg-purple-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white" : "border-slate-200 bg-slate-50 text-slate-700 hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"}`} aria-label={key.action === "backspace" ? "Delete last character" : key.label}>{key.label}</button>)}</div>
        <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => addMemory()} disabled={Boolean(result.error)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300">M+</button><button type="button" onClick={() => addMemory(-1)} disabled={Boolean(result.error)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300">M−</button><button type="button" onClick={() => insert(String(memory))} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300">MR</button><button type="button" onClick={() => setMemory(0)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300">MC</button><button type="button" onClick={() => insert("ans")} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300">Insert Ans</button><button type="button" onClick={() => copy()} disabled={Boolean(result.error)} className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"><Copy className="h-3.5 w-3.5" />Copy result</button></div>
        <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-700"><button type="button" onClick={() => setAdvancedOpen((open) => !open)} aria-expanded={advancedOpen} className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Settings2 className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Precision & graph range</span><span className="mt-0.5 block text-xs text-slate-500">Choose result digits and function plot boundaries.</span></span></span><span className="text-xs font-bold text-purple-700 dark:text-purple-300">{advancedOpen ? "Hide" : "Adjust"}</span></button>{advancedOpen && <div className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2"><NumberField id="scientific-calc-precision" label="Significant digits" value={precision} onChange={setPrecision} min="1" max="14" step="1" /><label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show function graph</span><span className="text-xs text-slate-500">Plot when the expression contains x.</span></span><input type="checkbox" checked={showGraph} onChange={(event) => setShowGraph(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label><NumberField id="scientific-calc-min-x" label="Graph start x" value={minX} onChange={setMinX} step="any" /><NumberField id="scientific-calc-max-x" label="Graph end x" value={maxX} onChange={setMaxX} step="any" /></div>}</div>
        <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800"><button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"><RefreshCw className="h-4 w-4" />Reset</button><button type="button" onClick={handleEquals} disabled={Boolean(result.error)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 dark:bg-purple-600">Evaluate expression</button></div>
      </StudioCard>

      <div className="space-y-6">{showGraph && <StudioCard className="p-5 sm:p-6"><div className="mb-3 flex items-center justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900 dark:text-white">Function plot</h2><p className="mt-1 text-xs text-slate-500">Use x in your expression to graph a function.</p></div><ChartNoAxesCombined className="h-5 w-5 text-purple-500" /></div>{graphEnabled ? <FunctionGraph expression={expression} angleMode={angleMode} ans={ans} minX={minX} maxX={maxX} precision={places} /> : <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center dark:border-slate-700"><p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Try a plot expression</p><div className="mt-3 flex flex-wrap justify-center gap-2">{["sin(x)", "x^2 - 4", "sqrt(1 - x^2)"].map((example) => <button key={example} type="button" onClick={() => setExpression(example)} className="rounded-lg bg-purple-50 px-3 py-2 font-mono text-xs font-bold text-purple-800 dark:bg-purple-950/30 dark:text-purple-200">{example}</button>)}</div></div>}</StudioCard>}
        <StudioCard className="overflow-hidden p-0"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800"><div className="flex items-center gap-2"><History className="h-4 w-4 text-purple-600 dark:text-purple-300" /><h2 className="text-sm font-bold text-slate-900 dark:text-white">Recent calculations</h2></div><button type="button" onClick={() => setHistory([])} disabled={!history.length} className="text-xs font-bold text-slate-500 disabled:opacity-40">Clear</button></div>{history.length ? <ol className="max-h-72 divide-y divide-slate-100 overflow-auto dark:divide-slate-800">{history.map((item, index) => <li key={`${item.expression}-${index}`}><button type="button" onClick={() => { setExpression(item.expression); setAngleMode(item.angleMode); }} className="w-full p-4 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60"><span className="block break-all font-mono text-xs text-slate-500">{item.expression}</span><span className="mt-1 block break-all font-mono text-sm font-bold text-slate-900 dark:text-white">= {formatScientificResult(item.value, places)}</span></button></li>)}</ol> : <div className="p-5 text-sm text-slate-500">Press Evaluate to save a calculation in this session.</div>}</StudioCard>
        <StudioCard className="p-5 sm:p-6"><h2 className="text-base font-bold text-slate-900 dark:text-white">Supported functions</h2><div className="mt-3 grid gap-2 text-xs text-slate-600 dark:text-slate-300 sm:grid-cols-2"><p><code>sin, cos, tan</code> and inverse trig</p><p><code>sqrt, abs, ln, log, exp</code></p><p><code>+, −, ×, ÷, %, ^, !</code></p><p><code>pi, e, Ans, x</code> constants and graph variable</p></div><p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500 dark:bg-slate-950">Expressions are parsed locally with a restricted math grammar. No pasted expression is executed as JavaScript.</p></StudioCard></div>
    </div>
  </StudioPage>;
}
