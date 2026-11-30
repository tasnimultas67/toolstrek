"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  Calculator,
  ChevronDown,
  CircleHelp,
  Copy,
  Divide,
  Minus,
  Plus,
  RefreshCw,
  Settings2,
  Sparkles,
  Workflow,
  X as Multiply,
} from "lucide-react";
import { toast } from "sonner";
import StudioPage from "../StudioPage";
import { SelectField, STUDIO_CARD, STUDIO_FIELD, STUDIO_LABEL, StudioCard } from "../StudioUI";
import { approximate, calculateFractions, formatFraction, toDecimal } from "./fractionMath";

const TOOL_HREF = "/tools/fraction-calculator";
const OPERATIONS = [
  { value: "add", label: "Add", symbol: "+", icon: Plus },
  { value: "subtract", label: "Subtract", symbol: "−", icon: Minus },
  { value: "multiply", label: "Multiply", symbol: "×", icon: Multiply },
  { value: "divide", label: "Divide", symbol: "÷", icon: Divide },
];

function NumberLine({ result }) {
  const a = approximate(result.left);
  const b = approximate(result.right);
  const answer = approximate(result.result);
  const low = Math.min(0, a, b, answer) - 0.5;
  const high = Math.max(0, a, b, answer) + 0.5;
  const span = Math.max(1, high - low);
  const width = 760;
  const pad = 44;
  const start = pad;
  const end = width - pad;
  const xFor = (value) => start + ((value - low) / span) * (end - start);
  const zeroX = xFor(0);
  const marks = Array.from({ length: 9 }, (_, index) => low + (span * index) / 8);
  const points = [
    { name: "A", value: a, color: "#8b5cf6", y: 30 },
    { name: "B", value: b, color: "#06b6d4", y: 50 },
    { name: "Result", value: answer, color: "#10b981", y: 70 },
  ];

  return (
    <svg viewBox={`0 0 ${width} 118`} role="img" aria-label={`Number line showing A equals ${result.left.source}, B equals ${result.right.source}, and result equals ${formatFraction(result.result)}`} className="w-full overflow-visible">
      {marks.map((mark, index) => <g key={index}><line x1={xFor(mark)} x2={xFor(mark)} y1="79" y2="88" stroke="#94a3b8" strokeWidth="1" /><text x={xFor(mark)} y="108" textAnchor="middle" fontSize="10" fill="#64748b">{Number(mark.toFixed(1))}</text></g>)}
      <line x1={start} x2={end} y1="84" y2="84" stroke="#94a3b8" strokeWidth="2" />
      <line x1={zeroX} x2={zeroX} y1="75" y2="91" stroke="#475569" strokeWidth="1.5" />
      {points.map((point) => <g key={point.name}><line x1={zeroX} x2={xFor(point.value)} y1="84" y2="84" stroke={point.color} strokeOpacity="0.28" strokeWidth="7" strokeLinecap="round" /><circle cx={xFor(point.value)} cy="84" r={point.name === "Result" ? "7" : "5"} fill={point.color} stroke="white" strokeWidth="2" /><text x={xFor(point.value)} y={point.y} textAnchor="middle" fontSize="11" fontWeight="700" fill={point.color}>{point.name} {point.name === "A" ? result.left.source : point.name === "B" ? result.right.source : formatFraction(result.result)}</text></g>)}
    </svg>
  );
}

async function copyText(value) {
  await navigator.clipboard.writeText(value);
}

export default function FractionCalculator() {
  const [leftInput, setLeftInput] = useState("3/4");
  const [rightInput, setRightInput] = useState("2/3");
  const [operation, setOperation] = useState("add");
  const [precision, setPrecision] = useState("6");
  const [resultStyle, setResultStyle] = useState("both");
  const [showSteps, setShowSteps] = useState(true);
  const [showNumberLine, setShowNumberLine] = useState(true);
  const [showUnreduced, setShowUnreduced] = useState(true);
  const [allowNegative, setAllowNegative] = useState(true);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const computation = useMemo(
    () => calculateFractions(leftInput, rightInput, operation, Number(precision)),
    [leftInput, rightInput, operation, precision],
  );
  const result = computation.error || (!allowNegative && !computation.error && computation.result.n < 0n)
    ? null
    : computation;
  const error = computation.error || (!allowNegative && !computation.error && computation.result?.n < 0n ? "This operation produces a negative result. Enable negative results in the advanced options." : "");
  const selectedOperation = OPERATIONS.find((item) => item.value === operation);

  const handleReset = () => {
    setLeftInput("3/4");
    setRightInput("2/3");
    setOperation("add");
    setPrecision("6");
    setResultStyle("both");
    setShowSteps(true);
    setShowNumberLine(true);
    setShowUnreduced(true);
    setAllowNegative(true);
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await copyText(`${formatFraction(result.result)}\nMixed number: ${result.mixed}\nDecimal: ${result.decimal}\nPercent: ${toDecimal(result.percent, Number(precision))}%`);
      toast.success("Fraction result copied.");
    } catch {
      toast.error("Clipboard access is unavailable in this browser.");
    }
  };

  return (
    <StudioPage
      title="Fraction Calculator"
      description="Add, subtract, multiply, divide and reduce fractions with exact integer arithmetic. Follow the working line by line, compare improper and mixed forms, and see decimal, percent and number-line views update as you edit."
      category="Calculator"
      href={TOOL_HREF}
      icon={Workflow}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className={`${STUDIO_CARD} p-4`}><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Operation</p><p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{selectedOperation?.label}</p><p className="mt-1 text-xs text-slate-500">Exact fraction arithmetic</p></div>
        <div className={`${STUDIO_CARD} p-4`}><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Reduced answer</p><p className="mt-1 truncate text-xl font-extrabold text-slate-900 dark:text-white">{result ? formatFraction(result.result) : "—"}</p><p className="mt-1 text-xs text-slate-500">Lowest terms</p></div>
        <div className={`${STUDIO_CARD} p-4`}><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Mixed number</p><p className="mt-1 truncate text-xl font-extrabold text-slate-900 dark:text-white">{result ? result.mixed : "—"}</p><p className="mt-1 text-xs text-slate-500">Proper and whole forms</p></div>
        <div className={`${STUDIO_CARD} p-4`}><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Decimal value</p><p className="mt-1 truncate text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">{result ? result.decimal : "—"}</p><p className="mt-1 text-xs text-slate-500">Rounded half up to selected precision</p></div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <StudioCard className="p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Calculator className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Build your calculation</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Enter integers, decimals, fractions, or mixed numbers.</p></div></div>
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-end">
              <div><label htmlFor="fraction-a" className={STUDIO_LABEL}>First value · A</label><input id="fraction-a" value={leftInput} onChange={(event) => setLeftInput(event.target.value)} placeholder="3/4 or 1 1/2" inputMode="decimal" className={STUDIO_FIELD} /><p className="mt-1.5 text-xs text-slate-500">Example: 5/8, 1 3/4, −2.25</p></div>
              <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 sm:flex sm:w-44" role="group" aria-label="Fraction operation">
                {OPERATIONS.map(({ value, label, icon: Icon }) => <button key={value} type="button" onClick={() => setOperation(value)} aria-label={label} aria-pressed={operation === value} title={label} className={`flex min-h-10 flex-1 items-center justify-center rounded-lg text-sm font-bold transition ${operation === value ? "bg-white text-purple-700 shadow-sm dark:bg-slate-900 dark:text-purple-300" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"}`}><Icon className="h-4 w-4" /></button>)}
              </div>
              <div><label htmlFor="fraction-b" className={STUDIO_LABEL}>Second value · B</label><input id="fraction-b" value={rightInput} onChange={(event) => setRightInput(event.target.value)} placeholder="2/3" inputMode="decimal" className={STUDIO_FIELD} /><p className="mt-1.5 text-xs text-slate-500">The denominator cannot be zero.</p></div>
            </div>

            {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200"><CircleHelp className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}

            <div className="rounded-2xl border border-slate-200 dark:border-slate-700">
              <button type="button" onClick={() => setIsAdvancedOpen((open) => !open)} aria-expanded={isAdvancedOpen} aria-controls="fraction-options" className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Settings2 className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Display & calculation options</span><span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">Precision, output form, working and visualization</span></span></span><ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${isAdvancedOpen ? "rotate-180" : ""}`} /></button>
              {isAdvancedOpen && <div id="fraction-options" className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2">
                <SelectField id="fraction-result-style" label="Result presentation" value={resultStyle} onChange={setResultStyle} options={[{ value: "both", label: "Show improper and mixed" }, { value: "improper", label: "Improper fraction first" }, { value: "mixed", label: "Mixed number first" }]} />
                <SelectField id="fraction-precision" label="Decimal precision" value={precision} onChange={setPrecision} options={[{ value: "2", label: "2 decimal places" }, { value: "4", label: "4 decimal places" }, { value: "6", label: "6 decimal places" }, { value: "10", label: "10 decimal places" }, { value: "12", label: "12 decimal places" }]} />
                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show unreduced fraction</span><span className="mt-0.5 block text-xs text-slate-500">Keep the operation’s original numerator and denominator.</span></span><input type="checkbox" checked={showUnreduced} onChange={(event) => setShowUnreduced(event.target.checked)} className="h-4 w-4 shrink-0 accent-purple-600" /></label>
                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Allow negative answers</span><span className="mt-0.5 block text-xs text-slate-500">Useful for subtraction and signed inputs.</span></span><input type="checkbox" checked={allowNegative} onChange={(event) => setAllowNegative(event.target.checked)} className="h-4 w-4 shrink-0 accent-purple-600" /></label>
                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show step-by-step working</span><span className="mt-0.5 block text-xs text-slate-500">Explain common denominators and reduction.</span></span><input type="checkbox" checked={showSteps} onChange={(event) => setShowSteps(event.target.checked)} className="h-4 w-4 shrink-0 accent-purple-600" /></label>
                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show number-line view</span><span className="mt-0.5 block text-xs text-slate-500">Plot A, B and the answer together.</span></span><input type="checkbox" checked={showNumberLine} onChange={(event) => setShowNumberLine(event.target.checked)} className="h-4 w-4 shrink-0 accent-purple-600" /></label>
              </div>}
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row">
              <button type="button" onClick={handleReset} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"><RefreshCw className="h-4 w-4" />Reset</button>
              <button type="button" onClick={handleCopy} disabled={!result} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-purple-600 dark:hover:bg-purple-500"><Copy className="h-4 w-4" />Copy result</button>
            </div>
          </div>
        </StudioCard>

        <section className="min-w-0 space-y-5">
          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Exact result</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{result ? `${formatFraction(result.left)} ${selectedOperation?.symbol} ${formatFraction(result.right)}` : "Correct the inputs to see a result."}</p></div><span className="rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">BigInt · exact</span></div>
            {!result ? <div className="flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-slate-300 px-4 text-center text-sm text-slate-500 dark:border-slate-700">A valid fraction result will appear here.</div> : <div className="space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-indigo-50 p-5 dark:from-purple-950/30 dark:to-slate-950"><p className="text-[10px] font-bold uppercase tracking-widest text-purple-700 dark:text-purple-300">{resultStyle === "mixed" ? "Mixed-number answer" : "Reduced fraction"}</p><p className="mt-2 break-all text-3xl font-black tabular-nums text-slate-950 dark:text-white sm:text-4xl">{resultStyle === "mixed" ? result.mixed : formatFraction(result.result)}</p><p className="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300">{resultStyle === "mixed" ? `Reduced fraction: ${formatFraction(result.result)}` : `Mixed form: ${result.mixed}`}</p></div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Mixed number</p><p className="mt-1 break-all font-mono text-lg font-bold text-slate-900 dark:text-white">{result.mixed}</p></div><div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Decimal · {precision} places</p><p className="mt-1 break-all font-mono text-lg font-bold text-slate-900 dark:text-white">{result.decimal}</p>{result.exactDecimal && <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">Exact terminating decimal: {result.exactDecimal}</p>}</div><div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Percent</p><p className="mt-1 break-all font-mono text-lg font-bold text-slate-900 dark:text-white">{toDecimal(result.percent, Number(precision))}%</p><p className="mt-1 text-xs text-slate-500">Exact ratio: {formatFraction(result.percent)}%</p></div></div>
              {showUnreduced && <div className="rounded-xl bg-slate-50 px-3 py-2.5 text-xs dark:bg-slate-950"><span className="font-bold text-slate-500">Before reduction:</span><span className="ml-2 font-mono font-semibold text-slate-800 dark:text-slate-200">{formatFraction(result.raw)}</span></div>}
            </div>}
          </StudioCard>

          {result && showNumberLine && <StudioCard className="p-5 sm:p-6"><div className="mb-2 flex items-center justify-between gap-2"><div><h3 className="text-sm font-bold text-slate-900 dark:text-white">Live number line</h3><p className="mt-1 text-xs text-slate-500">Compare both values and the reduced result.</p></div><ArrowDownUp className="h-4 w-4 text-purple-500" /></div><NumberLine result={result} /><div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] font-bold text-slate-500"><span className="text-purple-600">● A</span><span className="text-cyan-600">● B</span><span className="text-emerald-600">● Result</span></div></StudioCard>}

          {result && showSteps && <StudioCard className="p-5 sm:p-6"><div className="mb-4 flex items-center gap-2"><Sparkles className="h-4 w-4 text-purple-500" /><h3 className="text-sm font-bold text-slate-900 dark:text-white">Working, line by line</h3></div><ol className="space-y-3">{result.working.map((step, index) => <li key={step} className="flex items-start gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 text-[10px] font-black text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">{index + 1}</span><p className="pt-0.5 text-sm leading-6 text-slate-700 dark:text-slate-300">{step}</p></li>)}</ol></StudioCard>}
        </section>
      </div>

      <StudioCard className="p-5 sm:p-6"><div className="flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Sparkles className="h-5 w-5" /></div><div><h2 className="font-bold text-slate-900 dark:text-white">Exact arithmetic, useful forms</h2><p className="mt-1 max-w-4xl text-sm leading-6 text-slate-600 dark:text-slate-300">Every calculation uses reduced integer fractions, so repeating decimal approximations never affect the exact answer. Input values can be fractions, mixed numbers, decimals or integers. Decimal and percent views are presentation formats rounded to your chosen precision.</p></div></div></StudioCard>
    </StudioPage>
  );
}
