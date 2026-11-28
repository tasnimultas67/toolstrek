"use client";

import { useMemo, useState } from "react";
import { Apple, Copy, Download, Info, Plus, RotateCcw, Trash2 } from "lucide-react";
import StudioPage from "./StudioPage";
import { NumberField, PrimaryButton, StudioCard, StudioStat, STUDIO_FIELD, STUDIO_LABEL } from "./StudioUI";

const STARTER_ROWS = [
  { id: "oats", name: "Rolled oats · dry", grams: 50, kcal: 389, protein: 16.9, carbs: 66.3, fat: 6.9, fiber: 10.6, sugar: 0.9, sodium: 2 },
  { id: "berries", name: "Blueberries", grams: 75, kcal: 57, protein: 0.7, carbs: 14.5, fat: 0.3, fiber: 2.4, sugar: 10, sodium: 1 },
  { id: "yogurt", name: "Plain Greek yogurt · nonfat", grams: 170, kcal: 59, protein: 10.3, carbs: 3.6, fat: 0.4, fiber: 0, sugar: 3.2, sodium: 36 },
];

const QUICK_FOODS = [
  { name: "Cooked white rice", kcal: 130, protein: 2.7, carbs: 28.2, fat: 0.3, fiber: 0.4, sugar: 0.1, sodium: 1 },
  { name: "Chicken breast · cooked", kcal: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, sugar: 0, sodium: 74 },
  { name: "Avocado", kcal: 160, protein: 2, carbs: 8.5, fat: 14.7, fiber: 6.7, sugar: 0.7, sodium: 7 },
  { name: "Olive oil", kcal: 884, protein: 0, carbs: 0, fat: 100, fiber: 0, sugar: 0, sodium: 2 },
];

const TARGET_DEFAULTS = { kcal: 2000, protein: 50, carbs: 275, fat: 78, sodium: 2300 };
const NUTRIENTS = [
  ["kcal", "Calories", "kcal"],
  ["protein", "Protein", "g"],
  ["carbs", "Carbohydrate", "g"],
  ["fat", "Fat", "g"],
  ["fiber", "Fiber", "g"],
  ["sugar", "Sugars", "g"],
  ["sodium", "Sodium", "mg"],
];
const NUM = (value) => Math.max(0, Number(value) || 0);
const round = (value, places = 1) => Number(value.toFixed(places));

function createFood(name = "New ingredient") {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, grams: 100, kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 };
}

export default function NutritionCalculator() {
  const [foods, setFoods] = useState(STARTER_ROWS);
  const [servings, setServings] = useState(2);
  const [targets, setTargets] = useState(TARGET_DEFAULTS);
  const [copyState, setCopyState] = useState("");

  const totals = useMemo(() => foods.reduce((sum, food) => {
    const factor = NUM(food.grams) / 100;
    for (const [key] of NUTRIENTS) sum[key] += NUM(food[key]) * factor;
    return sum;
  }, { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0 }), [foods]);

  const servingsCount = Math.max(1, NUM(servings));
  const perServing = Object.fromEntries(Object.entries(totals).map(([key, value]) => [key, value / servingsCount]));
  const macroCalories = totals.protein * 4 + totals.carbs * 4 + totals.fat * 9;
  const energyDifference = totals.kcal - macroCalories;

  const updateFood = (id, key, value) => {
    setFoods((current) => current.map((food) => food.id === id ? { ...food, [key]: value } : food));
  };

  const addFood = (preset) => {
    const item = preset || createFood();
    setFoods((current) => [...current, { ...item, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, grams: preset ? 100 : item.grams }]);
  };

  const summary = `Nutrition summary\n${foods.map((food) => `${food.name}: ${round(NUM(food.grams))} g`).join("\n")}\n\nMeal total: ${round(totals.kcal)} kcal · ${round(totals.protein)} g protein · ${round(totals.carbs)} g carbs · ${round(totals.fat)} g fat\nPer serving (${servingsCount}): ${round(perServing.kcal)} kcal · ${round(perServing.protein)} g protein · ${round(perServing.carbs)} g carbs · ${round(perServing.fat)} g fat`;

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopyState("Copied");
      window.setTimeout(() => setCopyState(""), 1800);
    } catch {
      setCopyState("Select and copy the summary");
      window.setTimeout(() => setCopyState(""), 2200);
    }
  };

  const downloadCsv = () => {
    const rows = [["Food", "Amount (g)", ...NUTRIENTS.map(([, label, unit]) => `${label} per 100g (${unit})`)]];
    foods.forEach((food) => rows.push([food.name, food.grams, ...NUTRIENTS.map(([key]) => food[key])]));
    rows.push(["MEAL TOTAL", "", ...NUTRIENTS.map(([key]) => round(totals[key]))]);
    rows.push(["PER SERVING", servingsCount, ...NUTRIENTS.map(([key]) => round(perServing[key]))]);
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "nutrition-summary.csv";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const reset = () => {
    setFoods(STARTER_ROWS);
    setServings(2);
    setTargets(TARGET_DEFAULTS);
  };

  return (
    <StudioPage
      title="Nutrition Calculator"
      description="Build a meal nutrition panel from editable food profiles. Adjust ingredient weights, serving count, and personal comparison targets, then copy or export the results."
      category="Health"
      href="/tools/nutrition-calculator"
      icon={Apple}
      badge="Meal Nutrition Studio"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Calories per serving" value={`${round(perServing.kcal).toLocaleString()} kcal`} icon={Apple} />
        <StudioStat label="Protein" value={`${round(perServing.protein)} g`} icon={Apple} />
        <StudioStat label="Carbohydrate" value={`${round(perServing.carbs)} g`} icon={Apple} />
        <StudioStat label="Fat" value={`${round(perServing.fat)} g`} icon={Apple} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-7">
          <StudioCard className="p-5 sm:p-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Meal ingredients</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Set each food&apos;s quantity and nutrition per 100 g.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => addFood()} className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-bold text-purple-800 hover:bg-purple-100 dark:border-purple-900 dark:bg-purple-950/30 dark:text-purple-200">
                  <Plus className="h-4 w-4" /> Add food
                </button>
                <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                  <RotateCcw className="h-3.5 w-3.5" /> Reset sample
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {foods.map((food, index) => (
                <article key={food.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="mb-4 flex flex-wrap items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-xs font-bold text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">{String(index + 1).padStart(2, "0")}</span>
                    <input className={`${STUDIO_FIELD} min-w-40 flex-1 font-semibold`} aria-label={`Food ${index + 1} name`} value={food.name} onChange={(event) => updateFood(food.id, "name", event.target.value)} maxLength={70} />
                    <button type="button" onClick={() => setFoods((current) => current.filter((item) => item.id !== food.id))} className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30" aria-label={`Remove ${food.name}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <label className={STUDIO_LABEL}>Amount</label>
                      <div className="relative"><input className={`${STUDIO_FIELD} pr-9`} type="number" min="0" step="1" value={food.grams} onChange={(event) => updateFood(food.id, "grams", event.target.value)} aria-label={`${food.name} amount in grams`} /><span className="absolute inset-y-0 right-3 flex items-center text-xs text-slate-400">g</span></div>
                    </div>
                    {NUTRIENTS.map(([key, label, unit]) => (
                      <div key={key}>
                        <label className={STUDIO_LABEL}>{label} <span className="font-normal normal-case">/{unit === "mg" ? "100 g · mg" : "100 g"}</span></label>
                        <input className={STUDIO_FIELD} type="number" min="0" step={key === "sodium" ? 1 : 0.1} value={food[key]} onChange={(event) => updateFood(food.id, key, event.target.value)} aria-label={`${food.name} ${label} per 100 grams`} />
                      </div>
                    ))}
                  </div>
                </article>
              ))}
              {foods.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">Add a food above to start your nutrition calculation.</div>}
            </div>

            <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Quick add profile</div>
              <div className="flex flex-wrap gap-2">
                {QUICK_FOODS.map((preset) => <button key={preset.name} type="button" onClick={() => addFood(preset)} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300">+ {preset.name}</button>)}
              </div>
            </div>
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Custom comparison targets</h2>
            <p className="mb-4 mt-1 text-sm text-slate-500 dark:text-slate-400">Edit these reference values to match the comparison you want.</p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {[
                ["kcal", "Energy", "kcal"], ["protein", "Protein", "g"], ["carbs", "Carbs", "g"], ["fat", "Fat", "g"], ["sodium", "Sodium", "mg"],
              ].map(([key, label, unit]) => <NumberField key={key} id={`target-${key}`} label={label} unit={unit} min="0" step={key === "sodium" ? 50 : 1} value={targets[key]} onChange={(value) => setTargets((current) => ({ ...current, [key]: value }))} />)}
            </div>
          </StudioCard>
        </div>

        <div className="space-y-5 xl:col-span-5">
          <StudioCard className="overflow-hidden">
            <div className="bg-gradient-to-r from-purple-700 to-indigo-700 p-5 text-white sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div><div className="text-xs font-bold uppercase tracking-wider text-purple-100">Nutrition facts</div><div className="mt-1 text-3xl font-extrabold tabular-nums">{round(totals.kcal).toLocaleString()} <span className="text-base font-semibold">kcal</span></div><div className="mt-1 text-xs text-purple-100">whole meal · {servingsCount} servings</div></div>
                <div className="w-40"><NumberField id="meal-servings" label="Servings" min="1" max="100" step="1" value={servings} onChange={setServings} /></div>
              </div>
            </div>
            <div className="space-y-4 p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-3">
                {NUTRIENTS.map(([key, label, unit]) => (
                  <div key={key} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/70">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{label} · per serving</div>
                    <div className="mt-1 text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">{round(perServing[key]).toLocaleString()} <span className="text-xs font-semibold text-slate-500">{unit}</span></div>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-purple-100 bg-purple-50/60 p-4 dark:border-purple-900/50 dark:bg-purple-950/20">
                <div className="flex items-start gap-2"><Info className="mt-0.5 h-4 w-4 shrink-0 text-purple-700 dark:text-purple-300" /><p className="text-xs leading-5 text-slate-600 dark:text-slate-300">Macro-derived energy: {round(macroCalories).toLocaleString()} kcal. Entered food calories differ by {round(Math.abs(energyDifference))} kcal across the meal; food labels and fiber conventions can explain differences.</p></div>
              </div>
              <div className="flex flex-wrap gap-2">
                <PrimaryButton onClick={copySummary}><Copy className="h-4 w-4" />{copyState || "Copy summary"}</PrimaryButton>
                <button type="button" onClick={downloadCsv} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"><Download className="h-4 w-4" /> Export CSV</button>
              </div>
            </div>
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Per-serving target comparison</h2>
            <div className="mt-4 space-y-4">
              {[["kcal", "Energy", "kcal"], ["protein", "Protein", "g"], ["carbs", "Carbohydrate", "g"], ["fat", "Fat", "g"], ["sodium", "Sodium", "mg"]].map(([key, label, unit]) => {
                const target = Math.max(0, NUM(targets[key]));
                const percent = target ? Math.min(100, (perServing[key] / target) * 100) : 0;
                return <div key={key}>
                  <div className="mb-1.5 flex justify-between gap-3 text-xs"><span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span><span className="tabular-nums text-slate-500">{round(perServing[key])} / {target} {unit}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all" style={{ width: `${percent}%` }} /></div>
                </div>;
              })}
            </div>
          </StudioCard>

          <p className="px-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Starter foods are editable estimates. For precise tracking, use the package label or a matching <a className="font-semibold text-purple-700 underline dark:text-purple-300" href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">USDA FoodData Central</a> record. Nutrient values vary by brand, preparation, and serving size.</p>
        </div>
      </div>
    </StudioPage>
  );
}
