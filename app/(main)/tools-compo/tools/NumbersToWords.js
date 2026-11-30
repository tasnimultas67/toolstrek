"use client";

import { useState } from "react";
import { AlertCircle, Calculator, ChevronDown, Coins, Copy, FileText, RefreshCw, Settings2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import StudioPage from "./StudioPage";
import { SelectField, STUDIO_FIELD, STUDIO_LABEL, StudioCard, StudioStat } from "./StudioUI";
import { convertNumberToWords } from "./numbers-to-words/numberToWordsCore";

const CURRENCY_OPTIONS = [
  { value: "BDT", label: "🇧🇩 BDT · Bangladeshi taka" },
  { value: "none", label: "No currency · number only" },
  { value: "USD", label: "🇺🇸 USD · US dollar" },
  { value: "EUR", label: "🇪🇺 EUR · Euro" },
  { value: "GBP", label: "🇬🇧 GBP · British pound" },
  { value: "JPY", label: "🇯🇵 JPY · Japanese yen" },
  { value: "INR", label: "🇮🇳 INR · Indian rupee" },
  { value: "CAD", label: "🇨🇦 CAD · Canadian dollar" },
  { value: "AUD", label: "🇦🇺 AUD · Australian dollar" },
  { value: "CHF", label: "🇨🇭 CHF · Swiss franc" },
  { value: "CNY", label: "🇨🇳 CNY · Chinese yuan" },
  { value: "RUB", label: "🇷🇺 RUB · Russian ruble" },
];

const DEFAULT_STATE = {
  inputNumber: "",
  outputWords: [],
  currency: "BDT",
  letterCase: "titlecase",
  numberingSystem: "indian",
  lakhSpelling: "lac",
  paisaSpelling: "paisa",
  endingText: "only",
  customEndingText: "",
  numberOfResults: 2,
  isAdvancedOpen: false,
  enableRounding: true,
};

async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const field = document.createElement("textarea");
  field.value = value;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) throw new Error("Clipboard access is unavailable");
}

function FormField({ id, label, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className={STUDIO_LABEL}>{label}</label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

export default function NumbersToWords() {
  const [state, setState] = useState(DEFAULT_STATE);
  const [error, setError] = useState("");

  const isBDTSelected = state.currency === "BDT";
  const digitCount = state.inputNumber.replace(/\D/gu, "").replace(/^0+/u, "").length;

  const handleCalculate = (event) => {
    event?.preventDefault();
    const conversion = convertNumberToWords(state.inputNumber, state);
    setError(conversion.error);
    setState((previous) => ({ ...previous, outputWords: conversion.results }));
  };

  const updateInput = (value) => {
    const cleaned = value.replace(/[\s,_]/gu, "").slice(0, 128);
    setError("");
    setState((previous) => ({ ...previous, inputNumber: cleaned, outputWords: [] }));
  };

  const handleReset = () => {
    setState({ ...DEFAULT_STATE });
    setError("");
  };

  const updateSetting = (key, value) => {
    setError("");
    setState((previous) => ({ ...previous, [key]: value, ...(key === "isAdvancedOpen" ? {} : { outputWords: [] }) }));
  };

  const copyResult = async (value) => {
    try {
      await copyText(value);
      toast.success("Copied to clipboard.");
    } catch {
      toast.error("Clipboard access is unavailable in this browser.");
    }
  };

  const copyAllResults = () => copyResult(state.outputWords.join("\n\n"));

  const numberingLabel = state.numberingSystem === "indian" ? "Bangladeshi/Indian · lakh / crore" : "Western · million / billion";
  const currencyLabel = state.currency === "none" ? "No currency" : CURRENCY_OPTIONS.find((option) => option.value === state.currency)?.label.replace(/^[^·]+·\s*/u, "") || state.currency;

  return (
    <StudioPage
      title="Numbers to Words Converter"
      description="Convert whole numbers and decimal amounts into clear words. Choose Bangladeshi/Indian or Western numbering, format currencies, tune rounding and spelling, then copy one or more ready-to-use results."
      category="Productivity"
      href="/tools/numbers-to-words"
      icon={Calculator}
      badge="Number & Currency Studio"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Input digits" value={digitCount.toLocaleString()} icon={FileText} />
        <StudioStat label="Numbering system" value={state.numberingSystem === "indian" ? "Bangladeshi/Indian" : "Western"} icon={Calculator} detail={numberingLabel} />
        <StudioStat label="Currency" value={state.currency === "none" ? "None" : state.currency} icon={Coins} detail={currencyLabel} />
        <StudioStat label="Generated versions" value={state.outputWords.length || state.numberOfResults} icon={Sparkles} detail={state.outputWords.length ? "Ready to copy" : "Choose 1–3 outputs"} />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <StudioCard className="overflow-hidden">
          <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Conversion settings</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Enter a value and choose how it should be written.</p>
          </div>
          <form onSubmit={handleCalculate} className="space-y-5 p-5 sm:p-6">
            <FormField id="number-to-words-input" label="Number or decimal amount" hint="Paste values with commas or spaces. Up to 66 digits in Western mode or 21 digits in Bangladeshi/Indian mode.">
              <input
                id="number-to-words-input"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                maxLength={128}
                value={state.inputNumber}
                onChange={(event) => updateInput(event.target.value)}
                onPaste={(event) => {
                  const pasted = event.clipboardData.getData("text");
                  const cleaned = pasted.replace(/[\s,_]/gu, "");
                  if (cleaned !== pasted) {
                    event.preventDefault();
                    updateInput(cleaned);
                  }
                }}
                placeholder="Example: 6,000,000,000 or 2345.78"
                aria-invalid={Boolean(error)}
                aria-describedby="number-to-words-input-hint"
                className={`${STUDIO_FIELD} py-3 font-mono text-base tabular-nums`}
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField id="number-currency" label="Currency" value={state.currency} onChange={(value) => updateSetting("currency", value)} options={CURRENCY_OPTIONS} />
              <SelectField id="numbering-system" label="Numbering system" value={state.numberingSystem} onChange={(value) => updateSetting("numberingSystem", value)} options={[{ value: "indian", label: "Bangladeshi/Indian · thousand, lakh, crore" }, { value: "western", label: "Western · thousand, million, billion" }]} />
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-700">
              <button type="button" onClick={() => updateSetting("isAdvancedOpen", !state.isAdvancedOpen)} aria-expanded={state.isAdvancedOpen} aria-controls="number-advanced-options" className="flex w-full items-center justify-between gap-3 p-4 text-left">
                <span className="flex items-center gap-2"><span className="rounded-lg bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300"><Settings2 className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Advanced formatting</span><span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">Case, hyphens, currency precision, and regional wording</span></span></span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${state.isAdvancedOpen ? "rotate-180" : ""}`} />
              </button>
              {state.isAdvancedOpen && (
                <div id="number-advanced-options" className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2">
                  <SelectField id="number-letter-case" label="Letter case" value={state.letterCase} onChange={(value) => updateSetting("letterCase", value)} options={[{ value: "titlecase", label: "Title Case" }, { value: "lowercase", label: "lowercase" }, { value: "uppercase", label: "UPPERCASE" }]} />
                  <SelectField id="number-ending-text" label="Ending text" value={state.endingText} onChange={(value) => updateSetting("endingText", value)} options={[{ value: "only", label: "Only" }, { value: "exactly", label: "Exactly" }, { value: "custom", label: "Custom" }]} />
                  {state.endingText === "custom" && (
                    <div className="sm:col-span-2"><label htmlFor="number-custom-ending" className={STUDIO_LABEL}>Custom ending</label><input id="number-custom-ending" type="text" maxLength={80} value={state.customEndingText} onChange={(event) => updateSetting("customEndingText", event.target.value)} placeholder="e.g. payable, received, or approved" className={STUDIO_FIELD} /></div>
                  )}
                  <SelectField id="number-results-count" label="Number of results" value={String(state.numberOfResults)} onChange={(value) => updateSetting("numberOfResults", Number(value))} options={[{ value: "1", label: "1 version" }, { value: "2", label: "2 versions · compare hyphens" }, { value: "3", label: "3 versions" }]} />
                  <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                    <span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Round currency to 2 decimals</span><span className="mt-0.5 block text-xs leading-5 text-slate-500 dark:text-slate-400">{state.enableRounding ? "674.868 → 674.87" : "674.868 → 674.86 · truncate"}</span></span>
                    <input type="checkbox" checked={state.enableRounding} onChange={(event) => updateSetting("enableRounding", event.target.checked)} className="h-4 w-4 shrink-0 accent-purple-600" />
                  </label>
                  {isBDTSelected && <>
                    <SelectField id="number-lakh-spelling" label="Lakh spelling" value={state.lakhSpelling} onChange={(value) => updateSetting("lakhSpelling", value)} options={[{ value: "lac", label: "Lac" }, { value: "lakh", label: "Lakh" }]} />
                    <SelectField id="number-paisa-spelling" label="Fractional currency spelling" value={state.paisaSpelling} onChange={(value) => updateSetting("paisaSpelling", value)} options={[{ value: "paisa", label: "Paisa" }, { value: "poisha", label: "Poisha" }]} />
                  </>}
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row">
              <button type="button" onClick={handleReset} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"><RefreshCw className="h-4 w-4" />Reset</button>
              <button type="submit" className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 dark:bg-purple-600 dark:hover:bg-purple-500"><Calculator className="h-4 w-4" />Convert to words</button>
            </div>
          </form>
        </StudioCard>

        <section className="space-y-5">
          <StudioCard className="min-w-0 p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Converted words</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Copy a version or copy the complete comparison.</p></div>
              {state.outputWords.length > 0 && <button type="button" onClick={copyAllResults} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200"><Copy className="h-3.5 w-3.5" />Copy all</button>}
            </div>

            {error ? (
              <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>{error}</span></div>
            ) : state.outputWords.length ? (
              <div className="space-y-3">
                {state.outputWords.map((result, index) => (
                  <article key={`${index}-${result}`} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-950/50 sm:p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">Result {index + 1}</span>{state.numberOfResults === 2 && <span className="ml-2 text-[10px] font-medium text-slate-500 dark:text-slate-400">{index === 0 ? "No hyphens" : "Hyphenated"}</span>}</div><button type="button" onClick={() => copyResult(result)} aria-label={`Copy result ${index + 1}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"><Copy className="h-3.5 w-3.5" />Copy</button></div>
                    <p className="break-words text-base font-semibold leading-7 text-slate-900 dark:text-slate-100 sm:text-lg">{result}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center dark:border-slate-700"><span className="rounded-2xl bg-purple-100 p-3 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300"><FileText className="h-6 w-6" /></span><h3 className="mt-4 text-sm font-bold text-slate-800 dark:text-white">Your words will appear here</h3><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">Enter a number and convert it to see a copy-ready result. Large values are grouped without losing digit precision.</p></div>
            )}
          </StudioCard>

          {state.outputWords.length > 0 && (
            <StudioCard className="p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-2"><Coins className="h-4 w-4 text-purple-600 dark:text-purple-300" /><h3 className="text-sm font-bold text-slate-900 dark:text-white">Conversion details</h3></div>
              <dl className="grid gap-3 text-xs sm:grid-cols-2">
                {[["Input", state.inputNumber], ["Currency", currencyLabel], ["Numbering", numberingLabel], ["Letter case", state.letterCase], ["Ending", state.endingText === "custom" ? state.customEndingText || "Custom (empty)" : state.endingText], ["Currency rounding", state.enableRounding ? "On · round half up" : "Off · truncate to two decimals"]].map(([label, value]) => <div key={label} className="min-w-0 rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</dt><dd className="mt-1 break-words font-semibold text-slate-700 dark:text-slate-200">{value}</dd></div>)}
              </dl>
            </StudioCard>
          )}
        </section>
      </div>

      <StudioCard className="p-5 sm:p-6">
        <div className="flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Sparkles className="h-5 w-5" /></div><div><h2 className="font-bold text-slate-900 dark:text-white">Exact large-number conversion</h2><p className="mt-1 max-w-4xl text-sm leading-6 text-slate-600 dark:text-slate-300">Integer values are grouped as digit strings, so converting billions and larger values does not lose precision through JavaScript floating-point rounding. Western mode supports values through 999 vigintillion; Bangladeshi/Indian mode supports through 99 mahashankh. Currency decimals are rounded or truncated from the entered digits.</p></div></div>
      </StudioCard>
    </StudioPage>
  );
}
