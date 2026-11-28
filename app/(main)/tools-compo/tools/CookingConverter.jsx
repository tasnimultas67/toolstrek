"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, CookingPot, Copy, Scale, Thermometer, Utensils } from "lucide-react";
import StudioPage from "./StudioPage";
import { NumberField, PrimaryButton, SelectField, StudioCard, StudioStat } from "./StudioUI";

const MASS_UNITS = [
  { value: "g", label: "Gram (g)", factor: 1 },
  { value: "kg", label: "Kilogram (kg)", factor: 1000 },
  { value: "oz", label: "Ounce (oz)", factor: 28.349523125 },
  { value: "lb", label: "Pound (lb)", factor: 453.59237 },
];
const VOLUME_UNITS = [
  { value: "ml", label: "Milliliter (ml)", factor: 1 },
  { value: "l", label: "Liter (L)", factor: 1000 },
  { value: "tsp", label: "US teaspoon (tsp)", factor: 4.928921594 },
  { value: "tbsp", label: "US tablespoon (tbsp)", factor: 14.78676478 },
  { value: "cup", label: "US cup", factor: 236.5882365 },
  { value: "floz", label: "US fluid ounce (fl oz)", factor: 29.57352956 },
];
const INGREDIENTS = [
  { value: "water", label: "Water", density: 1 },
  { value: "milk", label: "Milk", density: 1.03 },
  { value: "oil", label: "Vegetable oil", density: 0.92 },
  { value: "flour", label: "All-purpose flour", density: 0.53 },
  { value: "sugar", label: "Granulated sugar", density: 0.85 },
  { value: "brownSugar", label: "Packed brown sugar", density: 0.93 },
  { value: "butter", label: "Butter", density: 0.96 },
  { value: "honey", label: "Honey", density: 1.42 },
  { value: "rice", label: "Uncooked rice", density: 0.85 },
  { value: "salt", label: "Table salt", density: 1.2 },
  { value: "custom", label: "Custom density", density: 1 },
];
const MASS_IDS = MASS_UNITS.map((unit) => unit.value);
const VOLUME_IDS = VOLUME_UNITS.map((unit) => unit.value);
const round = (value, precision) => Number(value.toFixed(precision));

export default function CookingConverter() {
  const [mode, setMode] = useState("volume");
  const [amount, setAmount] = useState("1");
  const [from, setFrom] = useState("cup");
  const [to, setTo] = useState("ml");
  const [ingredient, setIngredient] = useState("water");
  const [customDensity, setCustomDensity] = useState("1");
  const [precision, setPrecision] = useState("2");
  const [originalServings, setOriginalServings] = useState("4");
  const [targetServings, setTargetServings] = useState("4");
  const [applyScale, setApplyScale] = useState(false);
  const [copyState, setCopyState] = useState("");

  const availableFrom = mode === "mass" ? MASS_UNITS : mode === "volume" ? VOLUME_UNITS : mode === "temperature" ? [{ value: "c", label: "Celsius (°C)" }, { value: "f", label: "Fahrenheit (°F)" }] : [...MASS_UNITS, ...VOLUME_UNITS];
  const availableTo = availableFrom;
  const parsedAmount = Number(amount);
  const enteredAmount = Number.isFinite(parsedAmount) ? parsedAmount : 0;
  const densityInput = Number(customDensity);
  const density = ingredient === "custom" ? Math.min(10, Math.max(0.01, Number.isFinite(densityInput) ? densityInput : 1)) : INGREDIENTS.find((item) => item.value === ingredient)?.density || 1;
  const originalCount = Math.min(100, Math.max(1, Number(originalServings) || 1));
  const targetCount = Math.min(100, Math.max(1, Number(targetServings) || 1));
  const scaleFactor = applyScale ? targetCount / originalCount : 1;
  const scaledAmount = Math.max(0, enteredAmount) * scaleFactor;
  const conversionAmount = mode === "temperature" ? enteredAmount : scaledAmount;

  const conversion = useMemo(() => {
    let result = 0;
    let explanation = "";
    const fromIsMass = MASS_IDS.includes(from);
    const fromIsVolume = VOLUME_IDS.includes(from);
    const toIsMass = MASS_IDS.includes(to);
    const toIsVolume = VOLUME_IDS.includes(to);
    if (mode === "temperature") {
      result = from === to ? conversionAmount : from === "c" ? conversionAmount * 9 / 5 + 32 : (conversionAmount - 32) * 5 / 9;
      explanation = from === to ? "Same temperature scale" : from === "c" ? "°F = (°C × 9/5) + 32" : "°C = (°F − 32) × 5/9";
    } else if (fromIsMass && toIsMass) {
      const grams = conversionAmount * MASS_UNITS.find((unit) => unit.value === from).factor;
      result = grams / MASS_UNITS.find((unit) => unit.value === to).factor;
      explanation = "Converted through grams";
    } else if (fromIsVolume && toIsVolume) {
      const milliliters = conversionAmount * VOLUME_UNITS.find((unit) => unit.value === from).factor;
      result = milliliters / VOLUME_UNITS.find((unit) => unit.value === to).factor;
      explanation = "Converted through milliliters";
    } else if ((mode === "ingredient" || mode === "custom") && fromIsVolume && toIsMass) {
      const milliliters = conversionAmount * VOLUME_UNITS.find((unit) => unit.value === from).factor;
      result = milliliters * density / MASS_UNITS.find((unit) => unit.value === to).factor;
      explanation = `Volume × ${density} g/ml ingredient density`;
    } else if ((mode === "ingredient" || mode === "custom") && fromIsMass && toIsVolume) {
      const grams = conversionAmount * MASS_UNITS.find((unit) => unit.value === from).factor;
      result = grams / density / VOLUME_UNITS.find((unit) => unit.value === to).factor;
      explanation = `Weight ÷ ${density} g/ml ingredient density`;
    }
    return { result, explanation };
  }, [mode, from, to, conversionAmount, density]);

  const precisionValue = Math.max(0, Math.min(4, Number(precision) || 0));
  const formattedResult = round(conversion.result, precisionValue).toLocaleString(undefined, { minimumFractionDigits: precisionValue, maximumFractionDigits: precisionValue });
  const fromLabel = availableFrom.find((unit) => unit.value === from)?.label || from;
  const toLabel = availableTo.find((unit) => unit.value === to)?.label || to;

  const changeMode = (nextMode) => {
    setMode(nextMode);
    if (nextMode === "temperature") setApplyScale(false);
    if (nextMode === "mass") { setFrom("g"); setTo("oz"); }
    if (nextMode === "volume") { setFrom("ml"); setTo("cup"); }
    if (nextMode === "ingredient") { setFrom("cup"); setTo("g"); }
    if (nextMode === "temperature") { setFrom("f"); setTo("c"); }
  };

  const swap = () => { setFrom(to); setTo(from); };
  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(`${formattedResult} ${toLabel} (${conversionAmount} ${fromLabel})`);
      setCopyState("Copied");
      window.setTimeout(() => setCopyState(""), 1800);
    } catch {
      setCopyState("Clipboard unavailable");
      window.setTimeout(() => setCopyState(""), 2200);
    }
  };

  const quickConvert = (nextAmount, nextFrom, nextTo, nextMode) => {
    setAmount(String(nextAmount));
    setFrom(nextFrom);
    setTo(nextTo);
    setMode(nextMode);
    setApplyScale(false);
  };

  return (
    <StudioPage
      title="Cooking Converter"
      description="Convert kitchen weights, volumes, ingredient measures, and oven temperatures. Scale a recipe by servings and fine-tune ingredient density and output precision."
      category="Calculator"
      href="/tools/cooking-converter"
      icon={CookingPot}
      badge="Kitchen Conversion Studio"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Input amount" value={`${conversionAmount.toLocaleString()} ${from}`} icon={Utensils} />
        <StudioStat label="Converted amount" value={`${formattedResult} ${to}`} icon={ArrowLeftRight} />
        <StudioStat label="Ingredient density" value={`${density.toFixed(2)} g/ml`} icon={Scale} />
        <StudioStat label="Temperature" value={mode === "temperature" ? "Active" : "Available"} icon={Thermometer} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-7">
          <StudioCard className="p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Choose a conversion</h2>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[["volume", "Volume"], ["mass", "Weight"], ["ingredient", "Ingredient"], ["temperature", "Temperature"]].map(([id, label]) => <button key={id} type="button" onClick={() => changeMode(id)} className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${mode === id ? "border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-200" : "border-slate-200 text-slate-500 hover:border-purple-200 dark:border-slate-700 dark:text-slate-400"}`}>{label}</button>)}
            </div>

            <div className="mt-5 grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
              <div className="space-y-4">
                <NumberField id="cooking-amount" label="Amount" value={amount} onChange={setAmount} min={mode === "temperature" ? undefined : "0"} step="any" />
                <SelectField id="cooking-from" label="From" value={from} onChange={setFrom} options={availableFrom} />
              </div>
              <button type="button" onClick={swap} className="mb-1 flex h-11 w-11 items-center justify-center justify-self-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300" aria-label="Swap units"><ArrowLeftRight className="h-4 w-4" /></button>
              <SelectField id="cooking-to" label="To" value={to} onChange={setTo} options={availableTo} />
            </div>

            {(mode === "ingredient" && ((MASS_IDS.includes(from) && VOLUME_IDS.includes(to)) || (VOLUME_IDS.includes(from) && MASS_IDS.includes(to)))) && <div className="mt-4 grid gap-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-950 sm:grid-cols-2">
              <SelectField id="cooking-ingredient" label="Ingredient density" value={ingredient} onChange={setIngredient} options={INGREDIENTS.map(({ value, label }) => ({ value, label }))} />
              {ingredient === "custom" && <NumberField id="cooking-density" label="Custom density" min="0.01" max="10" step="0.01" unit="g/ml" value={customDensity} onChange={setCustomDensity} help="Enter grams per milliliter for your ingredient." />}
            </div>}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <SelectField id="cooking-precision" label="Decimal precision" value={precision} onChange={setPrecision} options={[0, 1, 2, 3, 4].map((value) => ({ value: String(value), label: `${value} decimal${value === 1 ? "" : "s"}` }))} />
              <div className="flex items-end"><PrimaryButton onClick={copyResult} className="w-full"><Copy className="h-4 w-4" />{copyState || "Copy conversion"}</PrimaryButton></div>
            </div>
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-4"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Recipe scaler</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Apply a serving ratio to the input amount.</p></div><label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"><input type="checkbox" checked={applyScale} disabled={mode === "temperature"} onChange={(event) => setApplyScale(event.target.checked)} className="h-4 w-4 accent-purple-600 disabled:opacity-40" /> Scale</label></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField id="original-servings" label="Original recipe servings" min="1" max="100" value={originalServings} onChange={setOriginalServings} />
              <NumberField id="target-servings" label="Target servings" min="1" max="100" value={targetServings} onChange={setTargetServings} />
            </div>
            <div className="mt-4 rounded-xl bg-purple-50 p-3 text-xs font-semibold text-purple-800 dark:bg-purple-950/30 dark:text-purple-200">Scale factor: {scaleFactor.toFixed(2)}× · {applyScale ? `${amount} × ${targetCount} ÷ ${originalCount}` : "Turn on Scale to apply the ratio"}</div>
          </StudioCard>
        </div>

        <div className="space-y-5 xl:col-span-5">
          <StudioCard className="overflow-hidden">
            <div className="bg-gradient-to-br from-purple-700 to-indigo-700 p-6 text-white">
              <div className="text-xs font-bold uppercase tracking-wider text-purple-100">Your conversion</div>
              <div className="mt-2 break-words text-3xl font-extrabold tabular-nums sm:text-4xl">{formattedResult} <span className="text-base font-semibold">{to}</span></div>
              <div className="mt-2 text-sm text-purple-100">{conversionAmount} {from} → {formattedResult} {to}</div>
            </div>
            <div className="space-y-3 p-5 sm:p-6">
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-300">Method: {conversion.explanation || "Select compatible units."}</div>
              <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">Cup and spoon measures use US customary volumes. Ingredient weight depends on density and how the ingredient is packed; treat density conversions as kitchen estimates.</p>
            </div>
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Quick conversions</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {[
                { label: "1 US cup → milliliters", action: () => quickConvert(1, "cup", "ml", "volume") },
                { label: "1 tablespoon → teaspoons", action: () => quickConvert(1, "tbsp", "tsp", "volume") },
                { label: "1 ounce → grams", action: () => quickConvert(1, "oz", "g", "mass") },
                { label: "350 °F → Celsius", action: () => quickConvert(350, "f", "c", "temperature") },
              ].map((item) => <button key={item.label} type="button" onClick={item.action} className="rounded-xl border border-slate-200 px-3 py-3 text-left text-xs font-semibold text-slate-600 transition hover:border-purple-300 hover:bg-purple-50/60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-purple-950/20">{item.label}</button>)}
            </div>
          </StudioCard>
        </div>
      </div>
    </StudioPage>
  );
}
