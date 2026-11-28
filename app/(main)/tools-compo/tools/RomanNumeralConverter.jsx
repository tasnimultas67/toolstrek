"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowLeftRight,
  BookOpen,
  Calculator,
  CaseSensitive,
  Check,
  Clock3,
  Copy,
  Download,
  Hash,
  Info,
  Keyboard,
  ListOrdered,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import StudioPage from "./StudioPage";
import { NumberField, SelectField, StudioCard, StudioStat, STUDIO_FIELD } from "./StudioUI";

const MAX_STANDARD = 3999;
const MAX_EXTENDED = 3999999;
const OVERLINE = "\u0305";
const STANDARD_PATTERN = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;
const ROMAN_VALUES = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const ROMAN_PARTS = [
  { value: 1000, symbol: "M", name: "one thousand" },
  { value: 900, symbol: "CM", name: "nine hundred" },
  { value: 500, symbol: "D", name: "five hundred" },
  { value: 400, symbol: "CD", name: "four hundred" },
  { value: 100, symbol: "C", name: "one hundred" },
  { value: 90, symbol: "XC", name: "ninety" },
  { value: 50, symbol: "L", name: "fifty" },
  { value: 40, symbol: "XL", name: "forty" },
  { value: 10, symbol: "X", name: "ten" },
  { value: 9, symbol: "IX", name: "nine" },
  { value: 5, symbol: "V", name: "five" },
  { value: 4, symbol: "IV", name: "four" },
  { value: 1, symbol: "I", name: "one" },
];
const ROMAN_PART_VALUES = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 };
const PRESETS = [
  { label: "Current year", arabic: String(new Date().getFullYear()) },
  { label: "Millennium", arabic: "2000" },
  { label: "Classic 1994", arabic: "1994" },
  { label: "Super Bowl LX", arabic: "60" },
  { label: "Magna Carta", arabic: "1215" },
  { label: "Lucky seven", arabic: "7" },
  { label: "Extended · 5000", arabic: "5000" },
];
const SYMBOLS = [
  { arabic: "1", roman: "I" }, { arabic: "2", roman: "II" }, { arabic: "3", roman: "III" },
  { arabic: "4", roman: "IV" }, { arabic: "5", roman: "V" }, { arabic: "6", roman: "VI" },
  { arabic: "7", roman: "VII" }, { arabic: "8", roman: "VIII" }, { arabic: "9", roman: "IX" },
  { arabic: "10", roman: "X" }, { arabic: "20", roman: "XX" }, { arabic: "40", roman: "XL" },
  { arabic: "50", roman: "L" }, { arabic: "90", roman: "XC" }, { arabic: "100", roman: "C" },
  { arabic: "400", roman: "CD" }, { arabic: "500", roman: "D" }, { arabic: "900", roman: "CM" },
  { arabic: "1000", roman: "M" }, { arabic: "2026", roman: "MMXXVI" },
];
const FIELD_LABEL = "mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400";
const SMALL_BUTTON = "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-purple-300 hover:text-purple-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300";

function standardToRoman(number) {
  let remaining = number;
  let text = "";
  const breakdown = [];
  for (const part of ROMAN_PARTS) {
    while (remaining >= part.value) {
      remaining -= part.value;
      text += part.symbol;
      breakdown.push({ symbol: part.symbol, value: part.value, name: part.name });
    }
  }
  return { text, breakdown };
}

function parseStandardRoman(value) {
  const text = value.toUpperCase();
  if (!text) return { valid: false, message: "Enter a Roman numeral." };
  if (!/^[IVXLCDM]+$/.test(text)) {
    return { valid: false, message: "Use only the Roman symbols I, V, X, L, C, D, and M." };
  }
  if (!STANDARD_PATTERN.test(text)) {
    return { valid: false, message: "That symbol order is not a standard Roman numeral. Check subtractive pairs and repetition rules." };
  }
  let valueTotal = 0;
  const breakdown = [];
  for (let index = 0; index < text.length;) {
    const pair = text.slice(index, index + 2);
    if (ROMAN_PART_VALUES[pair] && pair.length === 2) {
      const value = ROMAN_PART_VALUES[pair];
      valueTotal += value;
      breakdown.push({ symbol: pair, value, name: `${pair[0]} before ${pair[1]} uses subtraction`, explanation: `${ROMAN_VALUES[pair[1]]} − ${ROMAN_VALUES[pair[0]]} = ${value}` });
      index += 2;
    } else {
      const symbol = text[index];
      const value = ROMAN_VALUES[symbol];
      valueTotal += value;
      breakdown.push({ symbol, value, name: ROMAN_PARTS.find((part) => part.symbol === symbol)?.name || "single symbol", explanation: `${symbol} = ${value}` });
      index += 1;
    }
  }
  return { valid: true, value: valueTotal, breakdown };
}

function numberToRoman(raw, rangeMode) {
  const input = String(raw).trim();
  if (!/^(?:\d+|[1-9]\d{0,2}(?:,\d{3})+)$/.test(input)) return { output: "", error: "Enter a whole number using digits 0–9, with optional commas between thousands.", breakdown: [] };
  const normalized = input.replace(/,/g, "");
  const number = Number(normalized);
  const maximum = rangeMode === "extended" ? MAX_EXTENDED : MAX_STANDARD;
  if (!Number.isSafeInteger(number) || number < 1 || number > maximum) {
    return { output: "", error: `Enter a whole number from 1 to ${maximum.toLocaleString("en-US")}.`, breakdown: [] };
  }
  if (number <= MAX_STANDARD) {
    const result = standardToRoman(number);
    return { output: result.text, error: "", breakdown: result.breakdown };
  }
  const thousands = Math.floor(number / 1000);
  const remainder = number % 1000;
  const high = standardToRoman(thousands);
  const low = standardToRoman(remainder);
  const overlined = [...high.text].map((symbol) => `${symbol}${OVERLINE}`).join("");
  return {
    output: `${overlined}${low.text}`,
    error: "",
    breakdown: [
      ...high.breakdown.map((part) => ({ ...part, symbol: [...part.symbol].map((symbol) => `${symbol}${OVERLINE}`).join(""), value: part.value * 1000, name: `${part.name} × 1,000 (overline)` })),
      ...low.breakdown,
    ],
  };
}

function romanToNumber(raw, rangeMode) {
  const text = String(raw).trim().toUpperCase();
  if (!text) return { output: "", error: "Enter a Roman numeral.", breakdown: [] };
  if (!/^[IVXLCDM\u0305]+$/.test(text)) {
    return { output: "", error: "Use I, V, X, L, C, D, M; extended notation adds an overline after a symbol multiplied by 1,000.", breakdown: [] };
  }

  let high = "";
  let low = "";
  let readingLow = false;
  for (let index = 0; index < text.length; index += 1) {
    const symbol = text[index];
    if (symbol === "\u0305") return { output: "", error: "Place an overline directly after a Roman symbol, for example I̅V̅ for 4,000.", breakdown: [] };
    const overlined = text[index + 1] === "\u0305";
    if (overlined) {
      if (readingLow) return { output: "", error: "Write overlined thousands before the unmarked remainder.", breakdown: [] };
      high += symbol;
      index += 1;
    } else {
      readingLow = true;
      low += symbol;
    }
  }

  if (high && rangeMode !== "extended") {
    return { output: "", error: "Turn on Extended range to read overlined Roman notation." , breakdown: [] };
  }
  const highResult = high ? parseStandardRoman(high) : { valid: true, value: 0, breakdown: [] };
  const lowResult = low ? parseStandardRoman(low) : { valid: true, value: 0, breakdown: [] };
  if (!highResult.valid) return { output: "", error: `Overlined group: ${highResult.message}`, breakdown: [] };
  if (!lowResult.valid) return { output: "", error: `Remainder: ${lowResult.message}`, breakdown: [] };
  if (high && lowResult.value >= 1000) {
    return { output: "", error: "The unmarked remainder must be below 1,000 in extended notation.", breakdown: [] };
  }
  const value = highResult.value * 1000 + lowResult.value;
  const maximum = rangeMode === "extended" ? MAX_EXTENDED : MAX_STANDARD;
  if (value < 1 || value > maximum) return { output: "", error: `The value must be from 1 to ${maximum.toLocaleString("en-US")}.`, breakdown: [] };
  const breakdown = [
    ...highResult.breakdown.map((part) => ({ ...part, symbol: `${part.symbol}${OVERLINE}`, value: part.value * 1000, name: `${part.name} × 1,000 (overline)`, explanation: `${part.symbol}${OVERLINE} = ${part.value.toLocaleString()} × 1,000` })),
    ...lowResult.breakdown,
  ];
  return { output: String(value), error: "", breakdown };
}

function convertValue(value, mode, rangeMode, outputCase, groupNumbers) {
  const result = mode === "arabicToRoman" ? numberToRoman(value, rangeMode) : romanToNumber(value, rangeMode);
  if (!result.output || result.error) return result;
  if (mode === "arabicToRoman" && outputCase === "lower") result.output = result.output.toLowerCase();
  if (mode === "romanToArabic" && groupNumbers) result.output = Number(result.output).toLocaleString("en-US");
  return result;
}

const HISTORY_STORAGE_KEY = "roman_numeral_history";
const EMPTY_HISTORY = [];
let cachedHistoryRaw = null;
let cachedHistory = EMPTY_HISTORY;
const historyListeners = new Set();

function getHistorySnapshot() {
  if (typeof window === "undefined") return EMPTY_HISTORY;
  let raw;
  try { raw = window.localStorage.getItem(HISTORY_STORAGE_KEY); } catch { return EMPTY_HISTORY; }
  if (raw === cachedHistoryRaw) return cachedHistory;
  cachedHistoryRaw = raw;
  if (!raw) { cachedHistory = EMPTY_HISTORY; return cachedHistory; }
  try {
    const parsed = JSON.parse(raw);
    cachedHistory = Array.isArray(parsed) ? parsed : EMPTY_HISTORY;
  } catch { cachedHistory = EMPTY_HISTORY; }
  return cachedHistory;
}

function subscribeHistory(listener) {
  const onStorage = (event) => { if (event.key === HISTORY_STORAGE_KEY) listener(); };
  historyListeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => { historyListeners.delete(listener); window.removeEventListener("storage", onStorage); };
}

function persistHistory(items) {
  cachedHistory = items;
  cachedHistoryRaw = JSON.stringify(items);
  try { window.localStorage.setItem(HISTORY_STORAGE_KEY, cachedHistoryRaw); } catch { /* Storage can be disabled. */ }
  historyListeners.forEach((listener) => listener());
}

function formatInputLabel(mode) {
  return mode === "arabicToRoman" ? "Number" : "Roman numeral";
}

export default function RomanNumeralConverter() {
  const [mode, setMode] = useState("arabicToRoman");
  const [inputText, setInputText] = useState("");
  const [rangeMode, setRangeMode] = useState("standard");
  const [outputCase, setOutputCase] = useState("upper");
  const [groupNumbers, setGroupNumbers] = useState(true);
  const [workspaceMode, setWorkspaceMode] = useState("single");
  const [batchText, setBatchText] = useState("49\n1994\n2026\n5000");
  const [activeTab, setActiveTab] = useState("cheat-sheet");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const history = useSyncExternalStore(subscribeHistory, getHistorySnapshot, () => EMPTY_HISTORY);

  const translation = useMemo(
    () => inputText.trim() ? convertValue(inputText, mode, rangeMode, outputCase, groupNumbers) : { output: "", error: "", breakdown: [] },
    [inputText, mode, rangeMode, outputCase, groupNumbers],
  );
  const outputText = translation.output;
  const maximum = rangeMode === "extended" ? MAX_EXTENDED : MAX_STANDARD;
  const batchRows = useMemo(() => batchText.split(/\r?\n/).map((value) => value.trim()).filter(Boolean).slice(0, 100).map((value, index) => ({
    id: `${index}-${value}`,
    input: value,
    ...convertValue(value, mode, rangeMode, outputCase, groupNumbers),
  })), [batchText, mode, rangeMode, outputCase, groupNumbers]);
  const batchLimitReached = batchText.split(/\r?\n/).filter((value) => value.trim()).length > 100;
  const batchSuccessCount = batchRows.filter((row) => row.output && !row.error).length;

  const saveHistory = useCallback((input, result, currentMode, currentRange, currentCase) => {
    if (!input || !result) return;
    const previous = getHistorySnapshot();
    if (previous.some((item) => item.input === input && item.mode === currentMode && item.rangeMode === currentRange)) return;
    persistHistory([
      { id: Date.now(), input, output: result, mode: currentMode, rangeMode: currentRange, outputCase: currentCase, timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
      ...previous.slice(0, 9),
    ]);
  }, []);

  useEffect(() => {
    if (workspaceMode !== "single" || !translation.output || translation.error) return undefined;
    const timer = window.setTimeout(() => saveHistory(inputText.trim(), translation.output, mode, rangeMode, outputCase), 700);
    return () => window.clearTimeout(timer);
  }, [workspaceMode, translation, inputText, mode, rangeMode, outputCase, saveHistory]);

  const resetCopyState = () => { setCopied(false); setCopyError(false); };
  const handleModeChange = (nextMode) => { setMode(nextMode); setInputText(""); resetCopyState(); };
  const handleSwap = () => {
    if (!outputText || translation.error) return;
    const nextMode = mode === "arabicToRoman" ? "romanToArabic" : "arabicToRoman";
    setMode(nextMode);
    setInputText(outputText);
  };
  const handleClear = () => { setInputText(""); resetCopyState(); };
  const handlePreset = (value) => {
    const roman = numberToRoman(value, "extended").output;
    setInputText(mode === "arabicToRoman" ? value : roman);
  };
  const handleCopy = async (text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError(true);
      setCopied(false);
    }
  };
  const handleHistoryClick = (item) => {
    setMode(item.mode || "arabicToRoman");
    setRangeMode(item.rangeMode || "standard");
    setOutputCase(item.outputCase || "upper");
    setInputText(item.input);
    setWorkspaceMode("single");
  };
  const handleKeyboard = (symbol) => setInputText((current) => `${current}${symbol}`);
  const downloadBatch = () => {
    const rows = [[formatInputLabel(mode), "Result", "Status"], ...batchRows.map((row) => [row.input, row.output, row.error ? row.error : "OK"])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "roman-numeral-conversions.csv";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const clearHistory = () => persistHistory([]);

  return (
    <StudioPage
      title="Roman Numeral Converter"
      description="Convert standard and extended Roman numerals in either direction. Explore grouped breakdowns, batch conversion, repeatable references, and your private local conversion history."
      category="Education"
      href="/tools/roman-numeral-converter"
      icon={Calculator}
      badge="Numeral Conversion Studio"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Conversion mode" value={workspaceMode === "batch" ? "Batch" : mode === "arabicToRoman" ? "Number → Roman" : "Roman → Number"} icon={ArrowLeftRight} />
        <StudioStat label="Active range" value={rangeMode === "extended" ? "1 – 3,999,999" : "1 – 3,999"} icon={Hash} />
        <StudioStat label="Current result" value={outputText || "Ready"} icon={Calculator} />
        <StudioStat label="Saved locally" value={`${history.length} / 10`} icon={Clock3} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-7">
          <StudioCard className="overflow-hidden">
            <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Conversion workspace</h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose a direction, tune the notation, and convert as you type.</p>
                </div>
                <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800" aria-label="Workspace view">
                  {[{ id: "single", label: "Single" }, { id: "batch", label: "Batch" }].map((view) => (
                    <button key={view.id} type="button" onClick={() => setWorkspaceMode(view.id)} className={`rounded-lg px-3 py-2 text-xs font-bold transition ${workspaceMode === view.id ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500 dark:text-slate-400"}`}>
                      {view.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                {[{ id: "arabicToRoman", label: "Number to Roman" }, { id: "romanToArabic", label: "Roman to number" }].map((item) => (
                  <button key={item.id} type="button" onClick={() => handleModeChange(item.id)} aria-pressed={mode === item.id} className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${mode === item.id ? "border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-200" : "border-slate-200 text-slate-500 hover:border-purple-200 dark:border-slate-700 dark:text-slate-400"}`}>
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <SelectField id="roman-range" label="Notation range" value={rangeMode} onChange={setRangeMode} options={[{ value: "standard", label: "Standard · 1 to 3,999" }, { value: "extended", label: "Extended · 1 to 3,999,999" }]} />
                <SelectField id="roman-output-case" label="Roman letter case" value={outputCase} onChange={setOutputCase} options={[{ value: "upper", label: "Uppercase · MMXXVI" }, { value: "lower", label: "Lowercase · mmxxvi" }]} />
              </div>
              {mode === "romanToArabic" && <label className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"><input type="checkbox" checked={groupNumbers} onChange={(event) => setGroupNumbers(event.target.checked)} className="h-4 w-4 accent-purple-600" /> Group large results with commas</label>}
            </div>

            {workspaceMode === "single" ? (
              <div className="space-y-5 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label htmlFor="roman-input" className={FIELD_LABEL}>{mode === "arabicToRoman" ? "Whole number" : "Roman numeral"}</label>
                  <button type="button" onClick={handleSwap} disabled={!outputText || Boolean(translation.error)} className={SMALL_BUTTON}><ArrowLeftRight className="h-4 w-4" /> Swap direction</button>
                </div>
                <div className="relative">
                  <input id="roman-input" type="text" inputMode={mode === "arabicToRoman" ? "numeric" : "text"} autoCapitalize="characters" value={inputText} onChange={(event) => setInputText(mode === "romanToArabic" ? event.target.value.toUpperCase() : event.target.value)} placeholder={mode === "arabicToRoman" ? (rangeMode === "extended" ? "Try 2026, 3999, or 5000" : "Try 2026, 1994, or 49") : (rangeMode === "extended" ? "Try MMXXVI or I̅V̅" : "Try MMXXVI or MCMXCIV")} className={`${STUDIO_FIELD} pr-12 font-mono text-lg font-bold tracking-wide`} aria-describedby={translation.error ? "roman-error" : undefined} />
                  {inputText && <button type="button" onClick={handleClear} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800" aria-label="Clear input"><RotateCcw className="h-4 w-4" /></button>}
                </div>
                {translation.error && <div id="roman-error" role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm leading-5 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200">{translation.error}</div>}

                {mode === "romanToArabic" && <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
                  <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"><Keyboard className="h-4 w-4 text-purple-600" /> Roman keyboard</div>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                    {Object.keys(ROMAN_VALUES).map((symbol) => <button key={symbol} type="button" onClick={() => handleKeyboard(symbol)} className="rounded-xl border border-slate-200 bg-white px-2 py-2.5 font-mono text-sm font-extrabold text-slate-800 transition hover:border-purple-300 hover:bg-purple-50 hover:text-purple-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-purple-950/30">{symbol}<span className="mt-0.5 block text-[10px] font-normal text-slate-400">{ROMAN_VALUES[symbol]}</span></button>)}
                    {rangeMode === "extended" && <button type="button" onClick={() => handleKeyboard(OVERLINE)} className="rounded-xl border border-purple-200 bg-purple-50 px-2 py-2.5 font-mono text-sm font-extrabold text-purple-800 dark:border-purple-900 dark:bg-purple-950/30 dark:text-purple-200">◌̅<span className="mt-0.5 block text-[10px] font-normal">×1,000</span></button>}
                    <button type="button" onClick={() => setInputText((current) => current.slice(0, -1))} disabled={!inputText} className={`${SMALL_BUTTON} col-span-2 sm:col-span-1`}>Delete</button>
                  </div>
                </div>}

                <div className="overflow-hidden rounded-2xl border border-purple-200 dark:border-purple-900/50">
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-br from-purple-700 to-indigo-700 p-4 text-white sm:px-5">
                    <div><div className="text-xs font-bold uppercase tracking-wider text-purple-100">Converted result</div><div className="mt-1 break-all font-mono text-3xl font-extrabold sm:text-4xl" aria-live="polite">{outputText || "—"}</div></div>
                    <button type="button" onClick={() => handleCopy(outputText)} disabled={!outputText || Boolean(translation.error)} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/25 disabled:opacity-40">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? "Copied" : "Copy result"}</button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-4 text-xs text-slate-500 dark:bg-slate-900 dark:text-slate-400 sm:px-5">
                    <span>{outputText ? `${[...outputText].length} output characters` : "Your result updates instantly"}</span>
                    {copyError && <span role="status" className="text-rose-600">Clipboard is unavailable in this browser.</span>}
                    <span>{rangeMode === "extended" ? "Overline multiplies the marked group by 1,000" : "Canonical subtractive notation"}</span>
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"><Sparkles className="h-4 w-4 text-amber-500" /> Quick values</div>
                  <div className="flex flex-wrap gap-2">{PRESETS.filter((preset) => rangeMode === "extended" || Number(preset.arabic) <= MAX_STANDARD).map((preset) => <button key={preset.label} type="button" onClick={() => handlePreset(preset.arabic)} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-purple-300 hover:bg-purple-50 hover:text-purple-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-purple-950/20">{preset.label} · {preset.arabic}</button>)}</div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 p-5 sm:p-6">
                <div><label htmlFor="roman-batch" className={FIELD_LABEL}>One value per line · up to 100 rows</label><textarea id="roman-batch" rows={7} value={batchText} onChange={(event) => setBatchText(event.target.value)} placeholder={mode === "arabicToRoman" ? "49\n1994\n2026\n5000" : "XLIX\nMCMXCIV\nMMXXVI\nI̅V̅"} className={`${STUDIO_FIELD} resize-y font-mono text-sm leading-6`} /></div>
                <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-slate-500 dark:text-slate-400">{batchRows.length} rows · {batchSuccessCount} converted{batchLimitReached ? " · only the first 100 rows are shown" : ""}</span><div className="flex gap-2"><button type="button" onClick={() => handleCopy(batchRows.map((row) => `${row.input}\t${row.error || row.output}`).join("\n"))} disabled={!batchRows.length} className={SMALL_BUTTON}><Copy className="h-4 w-4" /> Copy rows</button><button type="button" onClick={downloadBatch} disabled={!batchRows.length} className={SMALL_BUTTON}><Download className="h-4 w-4" /> Export CSV</button></div></div>
                <div className="max-h-96 overflow-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                  {batchRows.length ? <table className="w-full min-w-[420px] text-left text-sm"><thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950 dark:text-slate-400"><tr><th className="px-4 py-3">Input</th><th className="px-4 py-3">Result</th><th className="px-4 py-3">Status</th></tr></thead><tbody>{batchRows.map((row) => <tr key={row.id} className="border-t border-slate-100 dark:border-slate-800"><td className="px-4 py-3 font-mono font-semibold text-slate-700 dark:text-slate-200">{row.input}</td><td className="break-all px-4 py-3 font-mono font-bold text-purple-700 dark:text-purple-300">{row.output || "—"}</td><td className="px-4 py-3 text-xs">{row.error ? <span className="text-rose-600">Invalid</span> : <span className="text-emerald-600">Ready</span>}</td></tr>)}</tbody></table> : <div className="p-8 text-center text-sm text-slate-500">Add values above to see batch results.</div>}
                </div>
              </div>
            )}
          </StudioCard>

          {history.length > 0 && <StudioCard className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white"><Clock3 className="h-4 w-4 text-purple-500" />Recent conversions</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Saved on this device only.</p></div><button type="button" onClick={clearHistory} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"><Trash2 className="h-3.5 w-3.5" /> Clear history</button></div>
            <div className="space-y-2">{history.map((item) => <button key={item.id} type="button" onClick={() => handleHistoryClick(item)} className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs transition hover:border-purple-300 dark:border-slate-800 dark:bg-slate-950"><span className="font-mono text-slate-600 dark:text-slate-300">{item.input}</span><span className="text-slate-400">→</span><span className="break-all font-mono font-bold text-purple-700 dark:text-purple-300">{item.output}</span><span className="text-slate-400">{item.timestamp}</span></button>)}</div>
          </StudioCard>}
        </div>

        <div className="space-y-5 xl:col-span-5">
          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3"><div><h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><ListOrdered className="h-5 w-5 text-purple-600" />Step-by-step breakdown</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">See how each symbol contributes to the total.</p></div><BookOpen className="h-5 w-5 text-purple-300" /></div>
            {inputText && outputText && !translation.error ? <div className="space-y-3">
              <div className="rounded-xl bg-slate-50 p-3 font-mono text-sm font-bold text-slate-800 dark:bg-slate-950 dark:text-slate-100">{mode === "arabicToRoman" ? `${inputText} = ` : `${inputText} = `}{translation.breakdown.map((part) => part.value.toLocaleString()).join(" + ")}{mode === "romanToArabic" ? ` = ${outputText}` : ` → ${outputText}`}</div>
              <div className="space-y-2">{translation.breakdown.map((part, index) => <div key={`${part.symbol}-${index}`} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2 text-xs dark:border-slate-800"><span className="font-mono font-extrabold text-purple-700 dark:text-purple-300">{part.symbol}</span><span className="flex-1 text-slate-500 dark:text-slate-400">{part.name}</span><span className="font-bold tabular-nums text-slate-700 dark:text-slate-200">{part.value.toLocaleString()}</span></div>)}</div>
              <div className="rounded-xl bg-purple-50 p-3 text-xs leading-5 text-purple-900 dark:bg-purple-950/30 dark:text-purple-200">{rangeMode === "extended" ? "An overline multiplies its Roman symbol group by 1,000." : "A smaller symbol before a larger symbol is subtracted; otherwise, values are added."}</div>
            </div> : <div className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center dark:border-slate-800 dark:bg-slate-950/50"><Info className="mb-2 h-7 w-7 text-slate-300" /><p className="text-sm text-slate-500 dark:text-slate-400">Enter a valid value to inspect its notation and arithmetic.</p></div>}
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4"><h2 className="text-lg font-bold text-slate-900 dark:text-white">Roman numeral reference</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">A compact guide to symbols and notation.</p></div>
            <div className="mb-4 flex gap-2 overflow-x-auto border-b border-slate-100 pb-2 dark:border-slate-800">{[{ id: "cheat-sheet", label: "Quick table", icon: Hash }, { id: "symbols", label: "Symbols", icon: Sparkles }, { id: "rules", label: "Rules", icon: Info }].map((tab) => { const Icon = tab.icon; return <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} aria-pressed={activeTab === tab.id} className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold ${activeTab === tab.id ? "bg-purple-700 text-white" : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"}`}><Icon className="h-3.5 w-3.5" />{tab.label}</button>; })}</div>
            {activeTab === "cheat-sheet" && <div className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">{SYMBOLS.map((pair) => <button key={pair.arabic} type="button" onClick={() => handlePreset(pair.arabic)} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left font-mono text-xs transition hover:border-purple-300 hover:bg-purple-50 dark:border-slate-800 dark:hover:bg-purple-950/20"><span className="text-slate-500">{pair.arabic}</span><span className="font-extrabold text-purple-700 dark:text-purple-300">{outputCase === "lower" ? pair.roman.toLowerCase() : pair.roman}</span></button>)}</div>}
            {activeTab === "symbols" && <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{Object.entries(ROMAN_VALUES).map(([symbol, value]) => <button key={symbol} type="button" onClick={() => { setMode("romanToArabic"); setInputText(symbol); setWorkspaceMode("single"); }} className="rounded-xl border border-slate-200 p-3 text-center transition hover:border-purple-300 hover:bg-purple-50 dark:border-slate-800 dark:hover:bg-purple-950/20"><span className="block font-mono text-xl font-extrabold text-purple-700 dark:text-purple-300">{symbol}</span><span className="text-xs text-slate-500">{value.toLocaleString()}</span></button>)}</div>}
            {activeTab === "rules" && <div className="space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300"><p><strong className="text-slate-900 dark:text-white">Additive:</strong> symbols are added when written from larger to smaller values (VI = 6).</p><p><strong className="text-slate-900 dark:text-white">Subtractive:</strong> I, X, and C may precede the next two higher symbols (IV = 4, IX = 9).</p><p><strong className="text-slate-900 dark:text-white">Repetition:</strong> I, X, C, and M may repeat up to three times; V, L, and D do not repeat.</p><p><strong className="text-slate-900 dark:text-white">Extended notation:</strong> an overline multiplies a standard Roman group by 1,000, allowing values up to 3,999,999.</p></div>}
          </StudioCard>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200"><div className="mb-1 flex items-center gap-2 font-bold"><CaseSensitive className="h-4 w-4" />Notation settings</div>Standard mode uses canonical subtractive notation up to 3,999. Extended mode uses combining overlines for thousands up to 3,999,999; it does not implement every historical Roman-number convention.</div>
        </div>
      </div>
    </StudioPage>
  );
}
