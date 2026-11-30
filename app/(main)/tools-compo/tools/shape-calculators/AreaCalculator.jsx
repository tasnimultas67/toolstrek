"use client";

import { useMemo, useState } from "react";
import { Calculator, Copy, DraftingCompass, RefreshCw, Settings2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import StudioPage from "../StudioPage";
import { NumberField, SelectField, STUDIO_FIELD, STUDIO_LABEL, StudioCard, StudioStat } from "../StudioUI";
import { AREA_SHAPES, AREA_UNITS, LENGTH_UNITS, calculateArea } from "./shapeMath";

const TOOL_HREF = "/tools/area-calculator";
const LENGTH_OPTIONS = Object.entries(LENGTH_UNITS).map(([value, unit]) => ({ value, label: unit.label }));
const AREA_OPTIONS = Object.entries(AREA_UNITS).map(([value, unit]) => ({ value, label: unit.label }));
const DEFAULT_DIMENSIONS = { length: "5", width: "3", side: "4", radius: "3", base: "5", height: "3", sideA: "4", sideB: "4", top: "4", bottom: "8", radiusX: "4", radiusY: "2.5" };

function AreaDiagram({ shape, dimensions, unit }) {
  const value = (key) => dimensions[key] || "—";
  const common = { stroke: "#7c3aed", strokeWidth: 3, fill: "#ede9fe" };
  return (
    <svg viewBox="0 0 420 220" role="img" aria-label={`${AREA_SHAPES[shape].label} area diagram with dimension labels`} className="w-full text-slate-600 dark:text-slate-300">
      <defs><marker id="area-arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="#94a3b8" /></marker></defs>
      {shape === "rectangle" && <><rect x="112" y="48" width="196" height="116" rx="4" {...common} /><line x1="112" x2="308" y1="185" y2="185" stroke="#94a3b8" markerStart="url(#area-arrow)" markerEnd="url(#area-arrow)" /><line x1="335" x2="335" y1="48" y2="164" stroke="#94a3b8" markerStart="url(#area-arrow)" markerEnd="url(#area-arrow)" /><text fill="currentColor" x="210" y="205" textAnchor="middle">{value("length")} {unit}</text><text fill="currentColor" x="355" y="110" transform="rotate(90 355 110)" textAnchor="middle">{value("width")} {unit}</text></>}
      {shape === "square" && <><rect x="125" y="38" width="170" height="140" rx="4" {...common} /><line x1="125" x2="295" y1="196" y2="196" stroke="#94a3b8" markerStart="url(#area-arrow)" markerEnd="url(#area-arrow)" /><text fill="currentColor" x="210" y="215" textAnchor="middle">Side {value("side")} {unit}</text></>}
      {shape === "circle" && <><circle cx="210" cy="110" r="72" {...common} /><line x1="210" x2="282" y1="110" y2="110" stroke="#64748b" strokeWidth="2" markerEnd="url(#area-arrow)" /><text fill="currentColor" x="249" y="98">r = {value("radius")} {unit}</text></>}
      {shape === "triangle" && <><path d="M88 168L326 168L238 48Z" {...common} /><line x1="238" x2="238" y1="48" y2="168" stroke="#94a3b8" strokeDasharray="5 4" /><text fill="currentColor" x="207" y="192" textAnchor="middle">Base {value("base")} {unit}</text><text fill="currentColor" x="248" y="105">h {value("height")} {unit}</text></>}
      {shape === "trapezoid" && <><path d="M132 54L288 54L340 168L80 168Z" {...common} /><text fill="currentColor" x="210" y="45" textAnchor="middle">Top {value("top")} {unit}</text><text fill="currentColor" x="210" y="192" textAnchor="middle">Bottom {value("bottom")} {unit}</text><line x1="210" x2="210" y1="54" y2="168" stroke="#94a3b8" strokeDasharray="5 4" /><text fill="currentColor" x="218" y="112">h {value("height")} {unit}</text></>}
      {shape === "parallelogram" && <><path d="M150 48L340 48L270 168L80 168Z" {...common} /><line x1="150" x2="150" y1="48" y2="168" stroke="#94a3b8" strokeDasharray="5 4" /><text fill="currentColor" x="210" y="192" textAnchor="middle">Base {value("base")} {unit} · height {value("height")} {unit}</text></>}
      {shape === "ellipse" && <><ellipse cx="210" cy="110" rx="122" ry="68" {...common} /><line x1="88" x2="332" y1="110" y2="110" stroke="#94a3b8" markerStart="url(#area-arrow)" markerEnd="url(#area-arrow)" /><line x1="210" x2="210" y1="42" y2="178" stroke="#94a3b8" markerStart="url(#area-arrow)" markerEnd="url(#area-arrow)" /><text fill="currentColor" x="210" y="102" textAnchor="middle">a {value("radiusX")} {unit}</text><text fill="currentColor" x="218" y="138">b {value("radiusY")} {unit}</text></>}
      <text x="210" y="18" textAnchor="middle" fill="#64748b" fontSize="11">Dimensions are drawn for reference · not to scale</text>
    </svg>
  );
}

function format(value, precision) {
  return Number.isFinite(value) ? value.toLocaleString("en-US", { maximumFractionDigits: precision }) : "—";
}

export default function AreaCalculator() {
  const [shape, setShape] = useState("rectangle");
  const [dimensions, setDimensions] = useState(DEFAULT_DIMENSIONS);
  const [inputUnit, setInputUnit] = useState("m");
  const [outputUnit, setOutputUnit] = useState("m2");
  const [precision, setPrecision] = useState("2");
  const [showPerimeter, setShowPerimeter] = useState(true);
  const [costPerArea, setCostPerArea] = useState("");
  const [currency, setCurrency] = useState("$");
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const result = useMemo(() => calculateArea(shape, dimensions, inputUnit, outputUnit), [shape, dimensions, inputUnit, outputUnit]);
  const precisionValue = Math.max(0, Math.min(8, Number(precision) || 0));
  const areaUnitLabel = AREA_UNITS[outputUnit]?.label.match(/\(([^)]+)\)/u)?.[1] || outputUnit;
  const perimeterUnitLabel = inputUnit;
  const areaCost = Number(costPerArea);
  const estimatedCost = !result.error && Number.isFinite(areaCost) && areaCost > 0 ? result.area * areaCost : null;

  const updateDimension = (key, value) => setDimensions((current) => ({ ...current, [key]: value }));
  const reset = () => { setShape("rectangle"); setDimensions(DEFAULT_DIMENSIONS); setInputUnit("m"); setOutputUnit("m2"); setPrecision("2"); setShowPerimeter(true); setCostPerArea(""); setCurrency("$"); };
  const report = result.error ? result.error : `${AREA_SHAPES[shape].label} area: ${format(result.area, precisionValue)} ${areaUnitLabel}\nFormula: ${result.formula}${result.perimeter === null ? "" : `\nPerimeter: ${format(result.perimeter, precisionValue)} ${perimeterUnitLabel}`}${estimatedCost === null ? "" : `\nEstimated cost: ${currency}${format(estimatedCost, precisionValue)}`}`;
  const copy = async () => { try { await navigator.clipboard.writeText(report); toast.success("Area calculation copied."); } catch { toast.error("Clipboard access is unavailable in this browser."); } };

  return (
    <StudioPage title="Area Calculator" description="Calculate the area of common 2D shapes with unit conversion, a dimension diagram, optional perimeter and material cost. See the formula and results update as you work." category="Calculator" href={TOOL_HREF} icon={DraftingCompass} badge="Geometry & Measurement Studio">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><StudioStat label="Calculated area" value={result.error ? "—" : `${format(result.area, precisionValue)} ${areaUnitLabel}`} detail={AREA_SHAPES[shape].label} icon={Calculator} /><StudioStat label="Formula" value={result.error ? "—" : result.formula} detail="Applied to the current shape" icon={Sparkles} />{showPerimeter && <StudioStat label="Perimeter" value={result.error || result.perimeter === null ? "—" : `${format(result.perimeter, precisionValue)} ${perimeterUnitLabel}`} detail="Approximation for ellipse circumference" icon={DraftingCompass} />}</div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
        <StudioCard className="p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><DraftingCompass className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Define the shape</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Choose a geometry, enter its dimensions, and set the units used in the result.</p></div></div>
          <div className="grid gap-4 sm:grid-cols-2"><SelectField id="area-shape" label="Shape" value={shape} onChange={setShape} options={Object.entries(AREA_SHAPES).map(([value, spec]) => ({ value, label: spec.label }))} /><SelectField id="area-input-unit" label="Dimension unit" value={inputUnit} onChange={setInputUnit} options={LENGTH_OPTIONS} /></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">{AREA_SHAPES[shape].inputs.map(([key, label]) => <NumberField key={key} id={`area-${key}`} label={label} value={dimensions[key]} onChange={(value) => updateDimension(key, value)} min="0" step="any" unit={inputUnit} />)}</div>
          <div className="mt-4"><SelectField id="area-output-unit" label="Result area unit" value={outputUnit} onChange={setOutputUnit} options={AREA_OPTIONS} /></div>
          {result.error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{result.error}</p>}
          <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-700"><button type="button" onClick={() => setAdvancedOpen((open) => !open)} aria-expanded={advancedOpen} className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Settings2 className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Precision & estimate</span><span className="mt-0.5 block text-xs text-slate-500">Choose rounding and optionally estimate material cost.</span></span></span><span className="text-xs font-bold text-purple-700 dark:text-purple-300">{advancedOpen ? "Hide" : "Adjust"}</span></button>{advancedOpen && <div className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2"><NumberField id="area-precision" label="Decimal places" value={precision} onChange={setPrecision} min="0" max="8" step="1" /><label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Show perimeter</span><span className="text-xs text-slate-500">Include edge length when available.</span></span><input type="checkbox" checked={showPerimeter} onChange={(event) => setShowPerimeter(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label><div><label htmlFor="area-cost" className={STUDIO_LABEL}>Price per {areaUnitLabel}</label><input id="area-cost" type="number" min="0" step="any" value={costPerArea} onChange={(event) => setCostPerArea(event.target.value)} className={STUDIO_FIELD} placeholder="Optional" /></div><div><label htmlFor="area-currency" className={STUDIO_LABEL}>Currency symbol</label><input id="area-currency" maxLength="6" value={currency} onChange={(event) => setCurrency(event.target.value)} className={STUDIO_FIELD} placeholder="$, ৳, €" /></div></div>}</div>
          <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800"><button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"><RefreshCw className="h-4 w-4" />Reset</button><button type="button" onClick={copy} disabled={Boolean(result.error)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 dark:bg-purple-600"><Copy className="h-4 w-4" />Copy result</button></div>
        </StudioCard>

        <div className="space-y-6"><StudioCard className="p-5 sm:p-6"><div className="mb-3 flex items-center justify-between gap-3"><div><h2 className="text-base font-bold text-slate-900 dark:text-white">Shape diagram</h2><p className="mt-1 text-xs text-slate-500">Measurements update in real time · diagram is not to scale</p></div><span className="rounded-full bg-purple-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-purple-700 dark:bg-purple-950/40 dark:text-purple-200">{AREA_SHAPES[shape].label}</span></div><AreaDiagram shape={shape} dimensions={dimensions} unit={inputUnit} /></StudioCard>
          <StudioCard className="p-5 sm:p-6"><h2 className="text-base font-bold text-slate-900 dark:text-white">How the area is calculated</h2><p className="mt-2 rounded-xl bg-slate-50 p-3 font-mono text-sm text-slate-700 dark:bg-slate-950 dark:text-slate-200">{result.error ? "Enter valid dimensions to show the formula." : result.formula}</p><div className="mt-3 grid gap-3 text-xs leading-5 text-slate-500 sm:grid-cols-2"><p>All lengths are converted to meters before the area is calculated, then converted to your chosen result unit.</p><p>Ellipse perimeter uses Ramanujan’s approximation. A dimension sketch is a guide and is not drawn to scale.</p></div>{estimatedCost !== null && <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">Estimated material amount: {currency}{format(estimatedCost, precisionValue)}</p>}</StudioCard></div>
      </div>
    </StudioPage>
  );
}
