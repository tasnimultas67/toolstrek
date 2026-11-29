"use client";

import { useMemo, useState } from "react";
import { Check, Clipboard, LandPlot, Ruler, Settings2, Sparkles } from "lucide-react";
import StudioPage from "../StudioPage";
import { StudioCard, StudioStat } from "../StudioUI";
import { GeoNumber, GeoSelect } from "./GeoPhysicsFields";
import { LandParcelGraphic } from "./GeoPhysicsGraphics";
import { AREA_UNIT_DEFINITIONS, LAND_PROFILES } from "./calculations";

const DEFAULT_PROFILE = "bangladesh";
const precisionOptions = [["0", "Whole number"], ["2", "2 decimals"], ["4", "4 decimals"], ["6", "6 decimals"]];
const areaFormatter = (value, precision) => Number.isFinite(value) ? value.toLocaleString(undefined, { maximumFractionDigits: precision }) : "—";

export default function LandUnitConverter() {
  const [amount, setAmount] = useState("1");
  const [inputUnit, setInputUnit] = useState("bigha");
  const [profileKey, setProfileKey] = useState(DEFAULT_PROFILE);
  const [customFactors, setCustomFactors] = useState(null);
  const [aspectPreset, setAspectPreset] = useState("1.5");
  const [customAspect, setCustomAspect] = useState("1.5");
  const [precision, setPrecision] = useState("4");
  const [group, setGroup] = useState("all");
  const [copied, setCopied] = useState(false);
  const profile = LAND_PROFILES[profileKey] || LAND_PROFILES[DEFAULT_PROFILE];
  const factors = customFactors || profile;
  const factorFor = (unit) => unit.regional ? Number(factors[unit.key]) : unit.factor;
  const selectedUnit = AREA_UNIT_DEFINITIONS.find((unit) => unit.id === inputUnit) || AREA_UNIT_DEFINITIONS[0];
  const numericAmount = amount === "" ? NaN : Number(amount);
  const inputFactor = factorFor(selectedUnit);
  const regionalFactorsValid = ["bighaSqFt", "kathaSqFt", "marlaSqFt", "kanalSqFt"].every((key) => Number.isFinite(Number(factors[key])) && Number(factors[key]) > 0);
  const valid = Number.isFinite(numericAmount) && numericAmount >= 0 && Number.isFinite(inputFactor) && inputFactor > 0 && regionalFactorsValid;
  const areaSqFt = valid ? numericAmount * inputFactor : 0;
  const results = useMemo(() => AREA_UNIT_DEFINITIONS.map((unit) => ({ ...unit, value: areaSqFt / (unit.regional ? Number(factors[unit.key]) : unit.factor) })), [areaSqFt, factors]);
  const visibleResults = group === "all" ? results : results.filter((unit) => unit.group === group);
  const ratio = aspectPreset === "custom" ? Number(customAspect) : Number(aspectPreset);
  const shownRatio = Number.isFinite(ratio) && ratio > 0 ? Math.min(5, Math.max(0.2, ratio)) : 1;
  const selectedLabel = `${areaFormatter(numericAmount, Number(precision))} ${selectedUnit.symbol}`;

  const updateCustomFactor = (key, value) => {
    setCustomFactors((current) => ({ ...(current || profile), [key]: value === "" ? "" : Number(value) }));
  };
  const chooseProfile = (key) => { setProfileKey(key); setCustomFactors(null); };
  const copy = async () => {
    const report = ["LAND AREA CONVERSION", `${areaFormatter(numericAmount, Number(precision))} ${selectedUnit.label}`, `Regional profile: ${profile.label}`, `Square feet: ${areaFormatter(areaSqFt, Number(precision))}`, ...results.map((unit) => `${unit.label}: ${areaFormatter(unit.value, Number(precision))} ${unit.symbol}`)].join("\n");
    try { await navigator.clipboard.writeText(report); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { setCopied(false); }
  };

  return <StudioPage title="Land Unit Converter" description="Convert land area across regional and standard units with editable local definitions, a live parcel illustration, and a transparent conversion breakdown." category="Calculator" href="/tools/land-unit-converter" icon={LandPlot} badge="Land Measurement Studio">
    <div className="grid gap-3 sm:grid-cols-3"><StudioStat label="Converted area" value={valid ? `${areaFormatter(areaSqFt / 43560, Number(precision))} ac` : "—"} icon={LandPlot} /><StudioStat label="Square feet" value={valid ? `${areaFormatter(areaSqFt, Number(precision))} ft²` : "—"} icon={Ruler} /><StudioStat label="Local definition" value={profileKey === "custom" ? "Custom" : profile.label.split(" · ")[0]} icon={Settings2} /></div>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,.84fr)_minmax(0,1.16fr)]">
      <div className="space-y-5">
        <StudioCard className="p-5 sm:p-6"><div className="flex items-start gap-3"><span className="rounded-xl bg-purple-100 p-2.5 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><LandPlot className="h-5 w-5" /></span><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Area to convert</h2><p className="mt-1 text-sm leading-5 text-slate-500">Choose the unit the measurement is currently in. Every result and the parcel graphic update as you edit.</p></div></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2"><GeoNumber id="land-amount" label="Area" value={amount} onChange={setAmount} min="0" step="any" /><GeoSelect id="land-input-unit" label="Starting unit" value={inputUnit} onChange={setInputUnit} options={AREA_UNIT_DEFINITIONS.map((unit) => [unit.id, `${unit.label} (${unit.symbol})`])} /></div>
          {!valid && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">Enter a non-negative area and make sure every regional unit definition has a positive square-foot factor.</p>}
          <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800"><div className="flex items-center gap-2"><Settings2 className="h-4 w-4 text-purple-600" /><h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Regional land definitions</h3></div><div className="mt-3"><GeoSelect id="land-profile" label="Reference region" value={profileKey} onChange={chooseProfile} options={Object.entries(LAND_PROFILES).map(([key, value]) => [key, value.label])} /></div><p className="mt-2 text-xs leading-5 text-slate-500">Bigha, katha, marla, and kanal vary by region. These are reference presets; edit the local record values below when your jurisdiction uses a different standard.</p>
            <details className="mt-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"><summary className="cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-300">Customize regional factors (ft²)</summary><div className="mt-3 grid gap-3 sm:grid-cols-2">{[["bighaSqFt", "Square feet per bigha"], ["kathaSqFt", "Square feet per katha / kattha"], ["marlaSqFt", "Square feet per marla"], ["kanalSqFt", "Square feet per kanal"]].map(([key, label]) => <GeoNumber key={key} id={`land-${key}`} label={label} value={factors[key]} onChange={(value) => updateCustomFactor(key, value)} min="0.0001" step="any" />)}</div><button type="button" onClick={() => setCustomFactors(null)} className="mt-3 text-xs font-bold text-purple-700 hover:underline dark:text-purple-300">Reset to {profile.label.split(" · ")[0]} values</button></details>
            <a href={profile.source} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:underline dark:text-purple-300">{profile.sourceNote}<span aria-hidden="true">↗</span></a>
          </div>
        </StudioCard>
        <StudioCard className="p-5"><div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-purple-600" /><h2 className="font-bold text-slate-900 dark:text-white">Graphic & output preferences</h2></div><div className="mt-4 grid gap-4 sm:grid-cols-2"><GeoSelect id="land-aspect" label="Parcel shape ratio" value={aspectPreset} onChange={setAspectPreset} options={[["1", "Square · 1:1"], ["1.5", "Balanced · 1.5:1"], ["2", "Wide · 2:1"], ["3", "Long · 3:1"], ["custom", "Custom ratio"]]} />{aspectPreset === "custom" && <GeoNumber id="land-custom-aspect" label="Custom width ÷ depth" value={customAspect} onChange={setCustomAspect} min="0.2" max="5" step="any" help="The drawing keeps equal area while changing its proportions." />}<GeoSelect id="land-precision" label="Result precision" value={precision} onChange={setPrecision} options={precisionOptions} /><GeoSelect id="land-group" label="Show unit group" value={group} onChange={setGroup} options={[["all", "All units"], ...Array.from(new Set(AREA_UNIT_DEFINITIONS.map((unit) => unit.group))).map((key) => [key, key])]} /></div></StudioCard>
      </div>
      <div className="space-y-5">
        <StudioCard className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Live parcel illustration</h2><p className="mt-1 text-xs text-slate-500">Illustrative equal-area shape · dimensions respond to amount and ratio</p></div><span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">{profile.label.split(" · ")[0]} profile</span></div><div className="bg-gradient-to-br from-slate-50 via-white to-indigo-50/70 p-3 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/20 sm:p-6"><LandParcelGraphic areaSqFt={areaSqFt} aspectRatio={shownRatio} unitProfile={profile.label} areaLabel={valid ? selectedLabel : "Enter area"} unitLabel={selectedUnit.label} /></div><div className="flex items-start gap-2 border-t border-slate-100 p-4 text-xs leading-5 text-slate-500 dark:border-slate-800"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />Parcel geometry is a scale-inspired illustration from area and selected aspect ratio; it is not a survey or legal boundary.</div></StudioCard>
        <StudioCard className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Conversion table</h2><p className="mt-1 text-xs text-slate-500">All units are derived from the same square-foot area.</p></div><button type="button" onClick={copy} disabled={!valid} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-purple-300 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"><Clipboard className="h-4 w-4" />{copied ? "Copied" : "Copy all"}</button></div><div className="grid gap-2 p-4 sm:grid-cols-2">{visibleResults.map((unit) => <div key={unit.id} className={`flex min-w-0 items-center justify-between gap-3 rounded-xl border p-3 ${unit.id === inputUnit ? "border-purple-200 bg-purple-50/70 dark:border-purple-900/60 dark:bg-purple-950/20" : "border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900/50"}`}><div className="min-w-0"><div className="truncate text-xs font-semibold text-slate-500">{unit.label}</div><div className="mt-1 text-[11px] text-slate-400">{unit.group}</div></div><div className="shrink-0 text-right"><div className="font-mono text-base font-extrabold tabular-nums text-slate-900 dark:text-white">{valid ? areaFormatter(unit.value, Number(precision)) : "—"}</div><div className="text-[11px] font-semibold text-slate-500">{unit.symbol}</div></div></div>)}</div></StudioCard>
      </div>
    </div>
  </StudioPage>;
}
