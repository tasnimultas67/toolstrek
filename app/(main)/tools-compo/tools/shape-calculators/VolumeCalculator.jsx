"use client";

import { useMemo, useState } from "react";
import { Box, Copy, Cuboid, RefreshCw, Settings2, Sparkles, Waves } from "lucide-react";
import { toast } from "sonner";
import StudioPage from "../StudioPage";
import { NumberField, SelectField, STUDIO_FIELD, STUDIO_LABEL, StudioCard, StudioStat } from "../StudioUI";
import { LENGTH_UNITS, VOLUME_SHAPES, VOLUME_UNITS, calculateVolume } from "./shapeMath";

const TOOL_HREF = "/tools/volume-calculator";
const LENGTH_OPTIONS = Object.entries(LENGTH_UNITS).map(([value, unit]) => ({ value, label: unit.label }));
const VOLUME_OPTIONS = Object.entries(VOLUME_UNITS).map(([value, unit]) => ({ value, label: unit.label }));
const DEFAULT_DIMENSIONS = { length: "2", width: "1.5", height: "1", side: "1.5", radius: "0.5", base: "1", triangleHeight: "0.8", depth: "2" };
const MASS_UNITS = { kg: { label: "Kilograms (kg)", factor: 1 }, g: { label: "Grams (g)", factor: 1000 }, lb: { label: "Pounds (lb)", factor: 2.2046226218 }, tonne: { label: "Metric tonnes (t)", factor: 0.001 } };

function VolumeDiagram({ shape, dimensions, unit, fillPercent }) {
  const value = (key) => dimensions[key] || "—";
  const parsedFill = Number(fillPercent);
  const fillHeight = (Math.max(0, Math.min(100, Number.isFinite(parsedFill) ? parsedFill : 0)) / 100) * 92;
  const common = { stroke: "#7c3aed", strokeWidth: 3, fill: "#ede9fe" };
  return <svg viewBox="0 0 420 230" role="img" aria-label={`${VOLUME_SHAPES[shape].label} volume diagram`} className="w-full text-slate-600 dark:text-slate-300">
    <defs><linearGradient id="volume-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.62" /><stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.28" /></linearGradient></defs>
    {shape === "cuboid" && <><path d="M100 78L224 34L324 75L200 120Z" {...common} /><path d="M100 78V174L200 214V120Z" {...common} /><path d="M200 120V214L324 168V75Z" fill="#ddd6fe" stroke="#7c3aed" strokeWidth="3" /><text fill="currentColor" x="208" y="228" textAnchor="middle">{value("length")} × {value("width")} × {value("height")} {unit}</text></>}
    {shape === "cube" && <><path d="M115 65L226 30L310 68L199 108Z" {...common} /><path d="M115 65V166L199 207V108Z" {...common} /><path d="M199 108V207L310 167V68Z" fill="#ddd6fe" stroke="#7c3aed" strokeWidth="3" /><text fill="currentColor" x="210" y="226" textAnchor="middle">Side {value("side")} {unit}</text></>}
    {shape === "cylinder" && <><path d="M130 62V166C130 189 290 189 290 166V62" fill="#ede9fe" stroke="#7c3aed" strokeWidth="3" /><ellipse cx="210" cy="62" rx="80" ry="25" {...common} /><path d="M130 166C130 189 290 189 290 166" fill="none" stroke="#7c3aed" strokeWidth="3" /><line x1="210" y1="62" x2="288" y2="62" stroke="#64748b" strokeDasharray="5 4" /><text fill="currentColor" x="220" y="50">r {value("radius")} {unit}</text><text fill="currentColor" x="302" y="118" transform="rotate(90 302 118)" textAnchor="middle">h {value("height")} {unit}</text></>}
    {shape === "sphere" && <><circle cx="210" cy="112" r="79" {...common} /><ellipse cx="210" cy="112" rx="79" ry="28" fill="none" stroke="#a78bfa" strokeWidth="2" strokeDasharray="5 4" /><line x1="210" y1="112" x2="289" y2="112" stroke="#64748b" strokeDasharray="5 4" /><text fill="currentColor" x="238" y="101">r {value("radius")} {unit}</text></>}
    {shape === "cone" && <><path d="M210 36L105 174C105 198 315 198 315 174Z" fill="#ede9fe" stroke="#7c3aed" strokeWidth="3" /><ellipse cx="210" cy="174" rx="105" ry="25" fill="#ddd6fe" stroke="#7c3aed" strokeWidth="3" /><line x1="210" y1="36" x2="210" y2="174" stroke="#94a3b8" strokeDasharray="5 4" /><line x1="210" y1="174" x2="313" y2="174" stroke="#64748b" /><text fill="currentColor" x="222" y="108">h {value("height")} {unit}</text><text fill="currentColor" x="250" y="166">r {value("radius")} {unit}</text></>}
    {shape === "triangularPrism" && <><path d="M100 174L157 60L213 174Z" {...common} /><path d="M213 174L270 60L326 174Z" fill="#ddd6fe" stroke="#7c3aed" strokeWidth="3" /><path d="M157 60L270 60M100 174L213 174" fill="none" stroke="#64748b" strokeDasharray="5 4" /><text fill="currentColor" x="157" y="198" textAnchor="middle">base {value("base")} {unit}</text><text fill="currentColor" x="164" y="111">h {value("triangleHeight")}</text><text fill="currentColor" x="274" y="202">depth {value("depth")} {unit}</text></>}
    {shape === "squarePyramid" && <><path d="M210 34L330 94L210 145L90 94Z" {...common} /><path d="M90 94L210 145V202Z" fill="#ddd6fe" stroke="#7c3aed" strokeWidth="3" /><path d="M210 145L330 94V202Z" fill="#c4b5fd" stroke="#7c3aed" strokeWidth="3" /><path d="M90 94L210 202L330 94" fill="none" stroke="#7c3aed" strokeWidth="3" /><text fill="currentColor" x="210" y="224" textAnchor="middle">Base side {value("side")} · height {value("height")} {unit}</text></>}
    <text x="210" y="17" textAnchor="middle" fill="#64748b" fontSize="11">Illustrative solid · not to scale</text>
    <text x="369" y="49" textAnchor="middle" fill="#64748b" fontSize="10">Fill</text><rect x="350" y="60" width="38" height="116" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" /><rect x="354" y={172 - fillHeight} width="30" height={fillHeight} rx="5" fill="url(#volume-fill)" /><text x="369" y="196" textAnchor="middle" fill="#64748b" fontSize="10">{Math.round(Number.isFinite(parsedFill) ? parsedFill : 0)}%</text>
  </svg>;
}

const format = (value, precision) => Number.isFinite(value) ? value.toLocaleString("en-US", { maximumFractionDigits: precision }) : "—";

export default function VolumeCalculator() {
  const [shape, setShape] = useState("cuboid");
  const [dimensions, setDimensions] = useState(DEFAULT_DIMENSIONS);
  const [inputUnit, setInputUnit] = useState("m");
  const [outputUnit, setOutputUnit] = useState("m3");
  const [fillPercent, setFillPercent] = useState("100");
  const [precision, setPrecision] = useState("3");
  const [density, setDensity] = useState("1000");
  const [massUnit, setMassUnit] = useState("kg");
  const [showMass, setShowMass] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const result = useMemo(() => calculateVolume(shape, dimensions, inputUnit, outputUnit, fillPercent), [shape, dimensions, inputUnit, outputUnit, fillPercent]);
  const places = Math.max(0, Math.min(8, Number(precision) || 0));
  const outputLabel = VOLUME_UNITS[outputUnit]?.label.match(/\(([^)]+)\)/u)?.[1] || outputUnit;
  const massValue = !result.error && Number.isFinite(Number(density)) && Number(density) >= 0 ? result.cubicMeters * Number(density) * MASS_UNITS[massUnit].factor : null;
  const updateDimension = (key, value) => setDimensions((current) => ({ ...current, [key]: value }));
  const reset = () => { setShape("cuboid"); setDimensions(DEFAULT_DIMENSIONS); setInputUnit("m"); setOutputUnit("m3"); setFillPercent("100"); setPrecision("3"); setDensity("1000"); setMassUnit("kg"); setShowMass(false); };
  const report = result.error ? result.error : `${VOLUME_SHAPES[shape].label} capacity: ${format(result.volume, places)} ${outputLabel}\nFilled volume at ${result.fillPercent}%: ${format(result.filledVolume, places)} ${outputLabel}\nFormula: ${result.formula}${showMass && massValue !== null ? `\nEstimated full mass: ${format(massValue, places)} ${massUnit} at ${density} kg/m³` : ""}`;
  const copy = async () => { try { await navigator.clipboard.writeText(report); toast.success("Volume calculation copied."); } catch { toast.error("Clipboard access is unavailable in this browser."); } };

  return <StudioPage title="Volume Calculator" description="Calculate the capacity of seven common 3D solids with metric or imperial inputs, converted volume units, a live shape diagram and fill-level estimates." category="Calculator" href={TOOL_HREF} icon={Cuboid} badge="3D Measurement Studio">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><StudioStat label="Capacity" value={result.error ? "—" : `${format(result.volume, places)} ${outputLabel}`} detail={VOLUME_SHAPES[shape].label} icon={Box} /><StudioStat label="Filled volume" value={result.error ? "—" : `${format(result.filledVolume, places)} ${outputLabel}`} detail={`${result.error ? "—" : result.fillPercent}% of capacity`} icon={Waves} /><StudioStat label="Formula" value={result.error ? "—" : result.formula} detail="Based on the selected solid" icon={Sparkles} /></div>
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
      <StudioCard className="p-5 sm:p-6"><div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Cuboid className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Choose a solid</h2><p className="mt-1 text-sm leading-6 text-slate-500">Enter dimensions in a common unit; the calculator converts the result independently.</p></div></div>
        <div className="grid gap-4 sm:grid-cols-2"><SelectField id="volume-shape" label="Solid" value={shape} onChange={setShape} options={Object.entries(VOLUME_SHAPES).map(([value, spec]) => ({ value, label: spec.label }))} /><SelectField id="volume-input-unit" label="Dimension unit" value={inputUnit} onChange={setInputUnit} options={LENGTH_OPTIONS} /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">{VOLUME_SHAPES[shape].inputs.map(([key, label]) => <NumberField key={key} id={`volume-${key}`} label={label} value={dimensions[key]} onChange={(value) => updateDimension(key, value)} min="0" step="any" unit={inputUnit} />)}</div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2"><SelectField id="volume-output-unit" label="Volume unit" value={outputUnit} onChange={setOutputUnit} options={VOLUME_OPTIONS} /><NumberField id="volume-fill-percent" label="Fill level" value={fillPercent} onChange={setFillPercent} min="0" max="100" step="any" unit="%" /></div>
        {result.error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{result.error}</p>}
        <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-700"><button type="button" onClick={() => setAdvancedOpen((open) => !open)} aria-expanded={advancedOpen} className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Settings2 className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Precision & density</span><span className="mt-0.5 block text-xs text-slate-500">Optional mass estimate from a custom material density.</span></span></span><span className="text-xs font-bold text-purple-700 dark:text-purple-300">{advancedOpen ? "Hide" : "Adjust"}</span></button>{advancedOpen && <div className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2"><NumberField id="volume-precision" label="Decimal places" value={precision} onChange={setPrecision} min="0" max="8" step="1" /><NumberField id="volume-density" label="Density" value={density} onChange={setDensity} min="0" step="any" unit="kg/m³" help="Water is about 1,000 kg/m³; choose a value for your material." /><SelectField id="volume-mass-unit" label="Mass display unit" value={massUnit} onChange={setMassUnit} options={Object.entries(MASS_UNITS).map(([value, item]) => ({ value, label: item.label }))} /><label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Estimate full mass</span><span className="text-xs text-slate-500">Capacity multiplied by density.</span></span><input type="checkbox" checked={showMass} onChange={(event) => setShowMass(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label></div>}</div>
        <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800"><button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"><RefreshCw className="h-4 w-4" />Reset</button><button type="button" onClick={copy} disabled={Boolean(result.error)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 dark:bg-purple-600"><Copy className="h-4 w-4" />Copy result</button></div>
      </StudioCard>
      <div className="space-y-6"><StudioCard className="p-5 sm:p-6"><div className="mb-3 flex items-center justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900 dark:text-white">Solid diagram</h2><p className="mt-1 text-xs text-slate-500">Updates with your dimensions · illustration is not to scale</p></div><span className="rounded-full bg-purple-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-purple-700 dark:bg-purple-950/40 dark:text-purple-200">{VOLUME_SHAPES[shape].label}</span></div><VolumeDiagram shape={shape} dimensions={dimensions} unit={inputUnit} fillPercent={Number(fillPercent)} /></StudioCard>
        <StudioCard className="p-5 sm:p-6"><h2 className="text-base font-bold text-slate-900 dark:text-white">Formula and conversion</h2><p className="mt-2 rounded-xl bg-slate-50 p-3 font-mono text-sm text-slate-700 dark:bg-slate-950 dark:text-slate-200">{result.error ? "Enter valid dimensions to show the formula." : result.formula}</p><div className="mt-3 grid gap-3 text-xs leading-5 text-slate-500 sm:grid-cols-2"><p>Each dimension is first converted to meters. The formula returns cubic meters, which are then converted to your selected unit.</p><p>Fill level affects the filled-volume estimate. It does not change the container’s full capacity.</p></div>{showMass && massValue !== null && <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">Estimated full mass: {format(massValue, places)} {massUnit}</p>}</StudioCard></div>
    </div>
  </StudioPage>;
}
