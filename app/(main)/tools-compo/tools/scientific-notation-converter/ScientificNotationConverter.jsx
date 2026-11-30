"use client";

import { useMemo, useState } from "react";
import { BarChart3, Copy, RefreshCw, Settings2, Sigma, Sparkles } from "lucide-react";
import { toast } from "sonner";
import StudioPage from "../StudioPage";
import { NumberField, SelectField, STUDIO_FIELD, STUDIO_LABEL, StudioCard, StudioStat } from "../StudioUI";
import { convertScientificNotation } from "./notationMath";

const TOOL_HREF = "/tools/scientific-notation-converter";

function MagnitudeChart({ exponent, mantissa }) {
  const start = exponent - 2;
  const x = 38;
  const width = 344;
  const coefficient = Math.abs(Number(mantissa));
  const positionWithinDecades = coefficient > 0 ? Math.log10(coefficient) : 0;
  const markerX = x + ((2 + positionWithinDecades) / 4) * width;
  return <svg viewBox="0 0 420 110" role="img" aria-label={`Magnitude scale centered on ten to the power ${exponent}`} className="w-full">
    <line x1={x} x2={x + width} y1="54" y2="54" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
    {[0, 1, 2, 3, 4].map((tick) => { const position = x + (tick / 4) * width; const power = start + tick; return <g key={power}><line x1={position} x2={position} y1="43" y2="66" stroke={tick === 2 ? "#7c3aed" : "#94a3b8"} strokeWidth={tick === 2 ? 2 : 1} /><text x={position} y="88" textAnchor="middle" fontSize="10" fill="#64748b">10^{power}</text></g>; })}
    <circle cx={markerX} cy="54" r="10" fill="#7c3aed" stroke="white" strokeWidth="3" /><text x="210" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6d28d9">Value position · {mantissa} × 10^{exponent}</text>
  </svg>;
}

export default function ScientificNotationConverter() {
  const [input, setInput] = useState("602200000000000000000000");
  const [significantFigures, setSignificantFigures] = useState("6");
  const [rounding, setRounding] = useState("nearest");
  const [format, setFormat] = useState("scientific");
  const [showExpanded, setShowExpanded] = useState(true);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const result = useMemo(() => convertScientificNotation(input, Number(significantFigures), rounding, format), [input, significantFigures, rounding, format]);

  const reset = () => { setInput("602200000000000000000000"); setSignificantFigures("6"); setRounding("nearest"); setFormat("scientific"); setShowExpanded(true); };
  const copy = async (value) => { try { await navigator.clipboard.writeText(value); toast.success("Notation copied to clipboard."); } catch { toast.error("Clipboard access is unavailable in this browser."); } };
  const report = result.error ? result.error : [
    `Input: ${input}`,
    `Scientific: ${result.scientific}`,
    `Engineering: ${result.engineering}`,
    `E notation: ${result.eNotation}`,
    `Expanded: ${result.expanded ?? "Not expanded because the value would exceed 5,000 digits."}`,
    `Significant figures shown: ${result.roundedSignificantDigits}`,
  ].join("\n");

  return <StudioPage title="Scientific Notation Converter" description="Convert large and small numbers into normalized scientific notation, engineering notation, or E notation. Set significant figures and rounding, then inspect the decimal shift on a live magnitude scale." category="Math" href={TOOL_HREF} icon={Sigma} badge="Number Format Studio">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><StudioStat label="Selected format" value={result.error ? "—" : result.selected} detail={`${result.error ? "—" : result.roundedSignificantDigits} significant digits`} icon={Sigma} /><StudioStat label="Order of magnitude" value={result.error ? "—" : `10^${result.exponent}`} detail="Power of ten after normalization" icon={BarChart3} /><StudioStat label="Input digits" value={result.error ? "—" : result.isZero ? "0" : result.significantDigits.toLocaleString()} detail="Significant digit sequence" icon={Sparkles} /></div>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,.82fr)_minmax(0,1.18fr)]">
      <StudioCard className="p-5 sm:p-6"><div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Sigma className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Format a number</h2><p className="mt-1 text-sm leading-6 text-slate-500">Type ordinary decimal or exponent notation. The converted forms update as you edit.</p></div></div>
        <label htmlFor="scientific-notation-input" className={STUDIO_LABEL}>Number to convert</label><input id="scientific-notation-input" type="text" inputMode="decimal" maxLength="2000" value={input} onChange={(event) => setInput(event.target.value)} className={`${STUDIO_FIELD} font-mono text-base`} placeholder="e.g. 0.0000042 or 4.2e-6" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2"><SelectField id="scientific-format" label="Primary output format" value={format} onChange={setFormat} options={[{ value: "scientific", label: "Scientific · × 10^n" }, { value: "engineering", label: "Engineering · exponent in 3s" }, { value: "e", label: "Computer · E notation" }]} /><NumberField id="scientific-significant-figures" label="Significant figures" value={significantFigures} onChange={setSignificantFigures} min="1" max="15" step="1" /></div>
        {result.error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{result.error}</p>}
        <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-700"><button type="button" onClick={() => setAdvancedOpen((open) => !open)} aria-expanded={advancedOpen} className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Settings2 className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Rounding & display</span><span className="mt-0.5 block text-xs text-slate-500">Set rounding behavior and choose which details to show.</span></span></span><span className="text-xs font-bold text-purple-700 dark:text-purple-300">{advancedOpen ? "Hide" : "Adjust"}</span></button>{advancedOpen && <div className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2"><SelectField id="scientific-rounding" label="Rounding rule" value={rounding} onChange={setRounding} options={[{ value: "nearest", label: "Round half up" }, { value: "down", label: "Truncate toward zero" }, { value: "up", label: "Round away from zero" }]} /><label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Expanded decimal</span><span className="text-xs text-slate-500">Show decimal form when manageable.</span></span><input type="checkbox" checked={showExpanded} onChange={(event) => setShowExpanded(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label></div>}</div>
        <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800"><button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"><RefreshCw className="h-4 w-4" />Reset</button><button type="button" onClick={() => copy(result.selected)} disabled={Boolean(result.error)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 dark:bg-purple-600"><Copy className="h-4 w-4" />Copy selected format</button></div>
      </StudioCard>
      <div className="space-y-6"><StudioCard className="p-5 sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900 dark:text-white">Notation comparison</h2><p className="mt-1 text-xs text-slate-500">Each representation describes the same value.</p></div><BarChart3 className="h-5 w-5 text-purple-500" /></div>{result.error ? <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-950">Enter a valid number to see its equivalent forms.</p> : <div className="space-y-3"><OutputRow label="Scientific" value={result.scientific} onCopy={copy} /><OutputRow label="Engineering" value={result.engineering} onCopy={copy} /><OutputRow label="E notation" value={result.eNotation} onCopy={copy} />{showExpanded && <OutputRow label="Expanded decimal" value={result.expanded ?? "Too large to expand safely on screen"} onCopy={copy} />}</div>}</StudioCard>
        <StudioCard className="p-5 sm:p-6"><h2 className="text-base font-bold text-slate-900 dark:text-white">Magnitude map</h2><p className="mt-1 text-xs text-slate-500">The marker moves across adjacent decades according to the normalized coefficient.</p>{result.error ? <div className="flex h-28 items-center justify-center text-sm text-slate-500">A valid number is needed for the scale.</div> : <MagnitudeChart exponent={result.exponent} mantissa={result.mantissa} />}<div className="mt-3 grid gap-3 text-xs leading-5 text-slate-600 dark:text-slate-300 sm:grid-cols-2"><p><strong>Scientific:</strong> one nonzero digit before the decimal point.</p><p><strong>Engineering:</strong> the exponent is a multiple of three, so the coefficient ranges from 1 to less than 1,000.</p></div></StudioCard>
        <StudioCard className="p-5 sm:p-6"><h2 className="text-base font-bold text-slate-900 dark:text-white">Conversion report</h2><pre className="mt-3 max-h-36 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-3 font-mono text-xs leading-5 text-slate-600 dark:bg-slate-950 dark:text-slate-300">{report}</pre><button type="button" onClick={() => copy(report)} disabled={Boolean(result.error)} className="mt-3 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"><Copy className="h-3.5 w-3.5" />Copy full report</button></StudioCard></div>
    </div>
  </StudioPage>;
}

function OutputRow({ label, value, onCopy }) {
  return <div className="flex min-w-0 flex-col gap-2 rounded-2xl border border-slate-200 p-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 break-all font-mono text-sm font-bold text-slate-900 dark:text-white">{value}</p></div><button type="button" onClick={() => onCopy(value)} className="self-start rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300" aria-label={`Copy ${label} notation`}><Copy className="h-4 w-4" /></button></div>;
}
