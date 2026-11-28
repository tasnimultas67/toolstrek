"use client";

import { useMemo, useState } from "react";
import { Copy, Flame, Gauge, Scale, Target } from "lucide-react";
import StudioPage from "./StudioPage";
import { NumberField, PrimaryButton, SelectField, StudioCard, StudioStat } from "./StudioUI";

const ACTIVITY = [
  { value: "1.2", label: "Mostly seated · 1.20" },
  { value: "1.375", label: "Light movement · 1.375" },
  { value: "1.55", label: "Moderate exercise · 1.55" },
  { value: "1.725", label: "Hard exercise · 1.725" },
  { value: "1.9", label: "Very high activity · 1.90" },
];
const GOALS = [
  { value: "0", label: "Maintain · 0 kcal/day" },
  { value: "-250", label: "Gentle deficit · −250 kcal/day" },
  { value: "-500", label: "Moderate deficit · −500 kcal/day" },
  { value: "250", label: "Gentle surplus · +250 kcal/day" },
  { value: "500", label: "Moderate surplus · +500 kcal/day" },
  { value: "custom", label: "Custom adjustment" },
];
const MACRO_PRESETS = {
  balanced: { protein: 25, fat: 30 },
  protein: { protein: 35, fat: 30 },
  lowerCarb: { protein: 30, fat: 40 },
  custom: { protein: 25, fat: 30 },
};
const asNum = (value) => Number(value) || 0;
const round = (value) => Math.round(value);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function CalorieCalculator() {
  const [units, setUnits] = useState("metric");
  const [age, setAge] = useState("30");
  const [weight, setWeight] = useState("70");
  const [height, setHeight] = useState("170");
  const [profile, setProfile] = useState("female");
  const [customOffset, setCustomOffset] = useState("-78");
  const [equation, setEquation] = useState("mifflin");
  const [bodyFat, setBodyFat] = useState("25");
  const [activity, setActivity] = useState("1.55");
  const [goal, setGoal] = useState("0");
  const [customAdjustment, setCustomAdjustment] = useState("0");
  const [macroPreset, setMacroPreset] = useState("balanced");
  const [proteinPercent, setProteinPercent] = useState(25);
  const [fatPercent, setFatPercent] = useState(30);
  const [copyState, setCopyState] = useState("");

  const calculation = useMemo(() => {
    const massKg = clamp(units === "metric" ? asNum(weight) : asNum(weight) / 2.2046226218, 30, 300);
    const heightCm = clamp(units === "metric" ? asNum(height) : asNum(height) * 2.54, 100, 250);
    const years = clamp(asNum(age), 18, 99);
    const fatPercentValue = clamp(asNum(bodyFat), 3, 70);
    const leanMassKg = massKg * (1 - fatPercentValue / 100);
    const offset = profile === "male" ? 5 : profile === "female" ? -161 : clamp(asNum(customOffset), -250, 250);
    const bmr = equation === "katch"
      ? 370 + 21.6 * leanMassKg
      : 10 * massKg + 6.25 * heightCm - 5 * years + offset;
    const tdee = bmr * asNum(activity);
    const adjustment = goal === "custom" ? asNum(customAdjustment) : asNum(goal);
    const target = Math.max(0, tdee + adjustment);
    const protein = Math.max(0, Math.min(100, asNum(proteinPercent)));
    const fat = Math.max(0, Math.min(100 - protein, asNum(fatPercent)));
    const carbs = 100 - protein - fat;
    return {
      massKg,
      heightCm,
      leanMassKg,
      bmr,
      tdee,
      target,
      adjustment,
      macros: {
        protein: (target * protein / 100) / 4,
        fat: (target * fat / 100) / 9,
        carbs: (target * carbs / 100) / 4,
      },
      percentages: { protein, fat, carbs },
    };
  }, [units, weight, height, age, bodyFat, profile, customOffset, equation, activity, goal, customAdjustment, proteinPercent, fatPercent]);

  const changeUnits = (nextUnits) => {
    if (nextUnits === units) return;
    if (nextUnits === "imperial") {
      setWeight(String(round(asNum(weight) * 2.2046226218 * 10) / 10));
      setHeight(String(round(asNum(height) / 2.54 * 10) / 10));
    } else {
      setWeight(String(round(asNum(weight) / 2.2046226218 * 10) / 10));
      setHeight(String(round(asNum(height) * 2.54 * 10) / 10));
    }
    setUnits(nextUnits);
  };

  const selectMacroPreset = (value) => {
    setMacroPreset(value);
    if (value !== "custom") {
      setProteinPercent(MACRO_PRESETS[value].protein);
      setFatPercent(MACRO_PRESETS[value].fat);
    }
  };

  const copySummary = async () => {
    const text = `Estimated calorie needs\nResting energy: ${round(calculation.bmr)} kcal/day\nMaintenance estimate: ${round(calculation.tdee)} kcal/day\nSelected target: ${round(calculation.target)} kcal/day\nMacros: ${round(calculation.macros.protein)} g protein, ${round(calculation.macros.carbs)} g carbohydrate, ${round(calculation.macros.fat)} g fat`;
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("Copied");
      window.setTimeout(() => setCopyState(""), 1800);
    } catch {
      setCopyState("Clipboard unavailable");
      window.setTimeout(() => setCopyState(""), 2200);
    }
  };

  return (
    <StudioPage
      title="Calorie Calculator"
      description="Estimate resting energy and daily maintenance calories, then customize an energy target and macro split using your units, activity, and chosen equation."
      category="Health"
      href="/tools/calorie-calculator"
      icon={Flame}
      badge="Energy Needs Studio"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Resting energy" value={`${round(calculation.bmr).toLocaleString()} kcal`} icon={Flame} />
        <StudioStat label="Maintenance estimate" value={`${round(calculation.tdee).toLocaleString()} kcal`} icon={Gauge} />
        <StudioStat label="Selected target" value={`${round(calculation.target).toLocaleString()} kcal`} icon={Target} />
        <StudioStat label="Lean body mass" value={`${calculation.leanMassKg.toFixed(1)} kg`} icon={Scale} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-7">
          <StudioCard className="p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Personal inputs</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Change any input to update the estimate.</p></div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800" aria-label="Measurement units">
                {["metric", "imperial"].map((unit) => <button key={unit} type="button" onClick={() => changeUnits(unit)} className={`rounded-lg px-3 py-2 text-xs font-bold capitalize ${units === unit ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500 dark:text-slate-400"}`}>{unit}</button>)}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField id="calorie-age" label="Age" min="18" max="99" value={age} unit="years" onChange={setAge} />
              <NumberField id="calorie-weight" label="Weight" min={units === "metric" ? "30" : "66"} max={units === "metric" ? "300" : "660"} step="0.1" value={weight} unit={units === "metric" ? "kg" : "lb"} onChange={setWeight} />
              <NumberField id="calorie-height" label="Height" min={units === "metric" ? "100" : "39"} max={units === "metric" ? "250" : "98.4"} step="0.1" value={height} unit={units === "metric" ? "cm" : "in"} onChange={setHeight} />
              <SelectField id="calorie-activity" label="Activity level" value={activity} onChange={setActivity} options={ACTIVITY} />
              <SelectField id="calorie-equation" label="Resting energy equation" value={equation} onChange={setEquation} options={[{ value: "mifflin", label: "Mifflin–St Jeor" }, { value: "katch", label: "Katch–McArdle · body fat required" }]} />
              {equation === "mifflin" ? <SelectField id="calorie-profile" label="Equation profile" value={profile} onChange={setProfile} options={[{ value: "female", label: "Female equation offset" }, { value: "male", label: "Male equation offset" }, { value: "custom", label: "Custom equation offset" }]} /> : <NumberField id="calorie-body-fat" label="Body fat" min="3" max="70" step="0.1" value={bodyFat} unit="%" onChange={setBodyFat} help={`Estimated lean mass: ${calculation.leanMassKg.toFixed(1)} kg`} />}
              {equation === "mifflin" && profile === "custom" && <NumberField id="calorie-offset" label="Custom equation offset" min="-250" max="250" value={customOffset} unit="kcal" onChange={setCustomOffset} help="The standard offsets are +5 and −161 kcal/day." />}
              {equation === "mifflin" && profile !== "custom" && <NumberField id="calorie-body-fat-optional" label="Body fat · optional" min="3" max="70" step="0.1" value={bodyFat} unit="%" onChange={setBodyFat} help="Used to show lean mass, not for the selected equation." />}
            </div>
            {((asNum(age) < 19 || asNum(age) > 78) && equation === "mifflin") && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">The original Mifflin–St Jeor study included adults aged 19–78. Results outside that range are extrapolations.</p>}
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Goal adjustment</h2>
            <p className="mb-4 mt-1 text-sm text-slate-500 dark:text-slate-400">Choose a daily adjustment from the maintenance estimate, or enter your own.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField id="calorie-goal" label="Daily adjustment" value={goal} onChange={setGoal} options={GOALS} />
              {goal === "custom" && <NumberField id="calorie-custom-adjustment" label="Custom adjustment" min="-1500" max="1500" step="50" value={customAdjustment} unit="kcal/day" onChange={setCustomAdjustment} />}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><div className="text-[11px] font-bold uppercase text-slate-400">Daily adjustment</div><div className="mt-1 font-bold tabular-nums text-slate-900 dark:text-white">{calculation.adjustment > 0 ? "+" : ""}{round(calculation.adjustment)} kcal</div></div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><div className="text-[11px] font-bold uppercase text-slate-400">Weekly energy adjustment</div><div className="mt-1 font-bold tabular-nums text-slate-900 dark:text-white">{round(calculation.adjustment * 7).toLocaleString()} kcal/week</div></div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><div className="text-[11px] font-bold uppercase text-slate-400">Activity multiplier</div><div className="mt-1 font-bold tabular-nums text-slate-900 dark:text-white">×{Number(activity).toFixed(3)}</div></div>
            </div>
          </StudioCard>
        </div>

        <div className="space-y-5 xl:col-span-5">
          <StudioCard className="overflow-hidden">
            <div className="bg-gradient-to-br from-purple-700 to-indigo-700 p-5 text-white sm:p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-purple-100">Estimated daily target</div>
              <div className="mt-2 text-4xl font-extrabold tabular-nums">{round(calculation.target).toLocaleString()} <span className="text-base font-semibold">kcal</span></div>
              <div className="mt-1 text-sm text-purple-100">Maintenance estimate: {round(calculation.tdee).toLocaleString()} kcal</div>
            </div>
            <div className="space-y-4 p-5 sm:p-6">
              <div className="grid grid-cols-3 gap-3">
                {[["Protein", calculation.macros.protein, calculation.percentages.protein], ["Carbs", calculation.macros.carbs, calculation.percentages.carbs], ["Fat", calculation.macros.fat, calculation.percentages.fat]].map(([label, grams, percent]) => <div key={label} className="rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-950"><div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</div><div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{round(grams)} g</div><div className="text-[11px] text-slate-400">{round(percent)}% energy</div></div>)}
              </div>
              <PrimaryButton onClick={copySummary} className="w-full"><Copy className="h-4 w-4" />{copyState || "Copy estimate"}</PrimaryButton>
            </div>
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4"><h2 className="text-base font-bold text-slate-900 dark:text-white">Macro distribution</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Preset or customize protein and fat. Carbohydrates use the remainder.</p></div>
            <SelectField id="macro-preset" label="Macro style" value={macroPreset} onChange={selectMacroPreset} options={[{ value: "balanced", label: "Balanced · 25 / 30 / 45" }, { value: "protein", label: "Higher protein · 35 / 30 / 35" }, { value: "lowerCarb", label: "Lower carbohydrate · 30 / 40 / 30" }, { value: "custom", label: "Custom percentages" }]} />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <NumberField id="macro-protein" label="Protein share" min="0" max="100" unit="%" value={proteinPercent} onChange={(value) => { setMacroPreset("custom"); setProteinPercent(Math.min(100, Math.max(0, asNum(value)))); setFatPercent((current) => Math.min(current, 100 - Math.min(100, Math.max(0, asNum(value))))); }} />
              <NumberField id="macro-fat" label="Fat share" min="0" max={100 - asNum(proteinPercent)} unit="%" value={fatPercent} onChange={(value) => { setMacroPreset("custom"); setFatPercent(Math.min(100 - asNum(proteinPercent), Math.max(0, asNum(value)))); }} />
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div className="flex h-full"><div className="bg-purple-700" style={{ width: `${calculation.percentages.protein}%` }} /><div className="bg-indigo-500" style={{ width: `${calculation.percentages.carbs}%` }} /><div className="bg-amber-400" style={{ width: `${calculation.percentages.fat}%` }} /></div>
            </div>
          </StudioCard>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200">
            Estimates are starting points, not medical advice. Actual energy needs vary and can differ substantially from equations. <a href="https://pubmed.ncbi.nlm.nih.gov/2305711/" target="_blank" rel="noreferrer" className="font-bold underline">Mifflin–St Jeor study</a> · <a href="https://www.govinfo.gov/content/pkg/CFR-2025-title21-vol2/xhtml/CFR-2025-title21-vol2-part101-subpartA.html" target="_blank" rel="noreferrer" className="font-bold underline">4/4/9 label factors</a>.
          </div>
        </div>
      </div>
    </StudioPage>
  );
}
