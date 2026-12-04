"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import ToolPageShell from "../ToolPageShell";
import { motion, AnimatePresence } from "framer-motion";
import {
  UtensilsCrossed,
  Users,
  Percent,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  History,
  Trash2,
  Settings2,
  Copy,
  Check,
  Star,
  TrendingUp,
  Clock,
  Plus,
  Minus,
  Calculator,
  HelpCircle,
  Lightbulb,
  Globe,
  FlaskConical,
  X,
  AlertCircle,
} from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────
const BRAND = "var(--color-brandColor)";
const HISTORY_KEY = "tip_calculator_history";
const HISTORY_LIMIT = 20;
const MAX_PEOPLE = 50;

const CURRENCIES = [
  { code: "BDT", symbol: "৳", name: "Bangladeshi Taka", decimals: 2 },
  { code: "USD", symbol: "$", name: "US Dollar", decimals: 2 },
  { code: "EUR", symbol: "€", name: "Euro", decimals: 2 },
  { code: "GBP", symbol: "£", name: "British Pound", decimals: 2 },
  { code: "INR", symbol: "₹", name: "Indian Rupee", decimals: 2 },
  { code: "SAR", symbol: "ر.س", name: "Saudi Riyal", decimals: 2 },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham", decimals: 2 },
  { code: "CAD", symbol: "CA$", name: "Canadian Dollar", decimals: 2 },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", decimals: 2 },
  { code: "JPY", symbol: "¥", name: "Japanese Yen", decimals: 0 },
  { code: "CNY", symbol: "CN¥", name: "Chinese Yuan", decimals: 2 },
  { code: "CHF", symbol: "CHF", name: "Swiss Franc", decimals: 2 },
];

const TIP_PRESETS = [
  { value: 5, label: "5%", desc: "Below Average" },
  { value: 10, label: "10%", desc: "Average" },
  { value: 15, label: "15%", desc: "Good" },
  { value: 18, label: "18%", desc: "Very Good" },
  { value: 20, label: "20%", desc: "Excellent" },
  { value: 25, label: "25%", desc: "Outstanding" },
];

const SERVICE_LEVELS = [
  { emoji: "😤", label: "Poor", tip: 5 },
  { emoji: "😐", label: "Fair", tip: 10 },
  { emoji: "🙂", label: "Good", tip: 15 },
  { emoji: "😊", label: "Great", tip: 20 },
  { emoji: "🤩", label: "Amazing", tip: 25 },
];

const FAQS = [
  {
    q: "What is the standard tip percentage?",
    a: "In the US, the standard tip is 15–20% of the pre-tax bill. For excellent service, 20–25% is common. In other countries, tipping customs vary significantly — some don't tip at all.",
  },
  {
    q: "Should I tip on the pre-tax or post-tax amount?",
    a: "Traditionally, tips are calculated on the pre-tax subtotal. However, many people tip on the total including tax, and either approach is acceptable. Use the “Calculate tip on tax-inclusive amount” option to switch.",
  },
  {
    q: "How do I split a bill fairly among multiple people?",
    a: "Divide the total bill (including tip) by the number of people. This calculator does it automatically. For unequal splits, turn off “Split bill equally” in Advanced Options and set each person's share.",
  },
  {
    q: "What is a service charge vs. a tip?",
    a: "A service charge is a mandatory fee added by the establishment, while a tip is voluntary. If a service charge is already included, you generally don't need to tip additionally.",
  },
  {
    q: "How does rounding work in bill splitting?",
    a: "When splitting bills, individual amounts often have decimals. “Round up” raises each person's share to the next whole unit of your currency, so the table is never short.",
  },
  {
    q: "Is tipping mandatory?",
    a: "No, tipping is generally voluntary. However, in service industries (restaurants, taxis, salons), tips are an important part of workers' income. Always consider the quality of service provided.",
  },
];

const TIPPING_FACTS = [
  {
    icon: "🍽️",
    title: "Restaurant Standard",
    desc: "15–20% is the standard tip range at full-service restaurants in the US.",
  },
  {
    icon: "🚕",
    title: "Taxi & Rideshare",
    desc: "Tip 15–20% for taxi rides. For rideshare apps, 10–15% is common.",
  },
  {
    icon: "💈",
    title: "Hair & Beauty",
    desc: "15–20% is standard for hairdressers, barbers, and beauty services.",
  },
  {
    icon: "🏨",
    title: "Hotel Services",
    desc: "In the US, tip about $1–5 per bag for porters and $2–5/day for housekeeping.",
  },
  {
    icon: "🍕",
    title: "Food Delivery",
    desc: "Tip at least $3–5, or 15–20% of the order total, for delivery drivers in the US.",
  },
  {
    icon: "☕",
    title: "Coffee Shops",
    desc: "10–15% or about $1 per drink is common at counter-service coffee shops in the US.",
  },
];

// ─── Utilities ────────────────────────────────────────────────────────────────

/** Parse a user-entered string to a finite, non-negative number. */
function toNum(value) {
  const n = parseFloat(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Round to cents to avoid floating-point drift before ceil/compare. */
function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** Ceil that is immune to 12.000000001-style float noise. */
function safeCeil(n) {
  return Math.ceil(round2(n));
}

function fmt(value, currency) {
  const { symbol, decimals } = currency;
  const n = Number.isFinite(Number(value)) ? Number(value) : 0;
  const sep = symbol.length > 1 ? "\u00A0" : "";
  return `${symbol}${sep}${n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

/** Equal percentage split that always sums to exactly 100. */
function equalShares(count) {
  const base = Math.floor(100 / count);
  const remainder = 100 - base * count;
  return Array.from(
    { length: count },
    (_, i) => base + (i < remainder ? 1 : 0),
  );
}

function blockInvalidNumberKeys(e) {
  if (["e", "E", "+", "-"].includes(e.key)) e.preventDefault();
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function NumberStepper({ value, onChange, min = 1, max = 100, label }) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="w-8 h-8 rounded-full flex items-center justify-center border border-[var(--border)] bg-[var(--muted)] hover:bg-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        aria-label={`Decrease ${label}`}
      >
        <Minus size={14} />
      </button>
      <span
        className="w-10 text-center font-semibold text-base tabular-nums"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="w-8 h-8 rounded-full flex items-center justify-center border border-[var(--border)] bg-[var(--muted)] hover:bg-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        aria-label={`Increase ${label}`}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}

/** Reusable numeric input: blocks e/+/-, ignores scroll-wheel changes. */
function NumberField({
  id,
  label,
  value,
  onChange,
  placeholder,
  prefix,
  suffixIcon,
  max,
}) {
  const prefixPad = prefix ? (prefix.length > 2 ? "pl-14" : "pl-9") : "pl-4";
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-[var(--muted-foreground)] mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] font-bold text-sm pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step="any"
          min="0"
          max={max}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={blockInvalidNumberKeys}
          onWheel={(e) => e.currentTarget.blur()}
          className={`w-full ${prefixPad} ${suffixIcon ? "pr-10" : "pr-4"} py-2.5 rounded-xl border border-[var(--border)] bg-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brandColor)]/40 focus:border-[var(--color-brandColor)] text-sm transition-all`}
        />
        {suffixIcon && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] pointer-events-none">
            {suffixIcon}
          </span>
        )}
      </div>
    </div>
  );
}

function ResultCard({ label, value, highlight = false, sub, dimmed = false }) {
  return (
    <div
      className={`rounded-2xl p-4 flex flex-col gap-1 transition-opacity ${
        dimmed ? "opacity-60" : ""
      } ${
        highlight
          ? "bg-gradient-to-br from-[#7c00fe] to-[#4635b1] text-white shadow-lg shadow-purple-500/20"
          : "bg-[var(--card)] border border-[var(--border)]"
      }`}
    >
      <span
        className={`text-xs font-medium uppercase tracking-widest ${
          highlight ? "text-purple-200" : "text-[var(--muted-foreground)]"
        }`}
      >
        {label}
      </span>
      <span
        className={`text-2xl font-bold tracking-tight tabular-nums break-all ${
          highlight ? "text-white" : ""
        }`}
      >
        {value}
      </span>
      {sub && (
        <span
          className={`text-xs ${highlight ? "text-purple-200" : "text-[var(--muted-foreground)]"}`}
        >
          {sub}
        </span>
      )}
    </div>
  );
}

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-[var(--border)] rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[var(--accent)] transition-colors"
      >
        <span className="font-medium text-sm">{q}</span>
        <span className="shrink-0 text-[var(--muted-foreground)]">
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-4 text-sm text-[var(--muted-foreground)] leading-relaxed">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ToggleRow({ label, sub, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--muted)] border border-[var(--border)] hover:bg-[var(--accent)] transition-colors text-left"
    >
      <span className="block">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-[var(--muted-foreground)]">
          {sub}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
          checked ? "bg-[var(--color-brandColor)]" : "bg-[var(--border)]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}

function SectionDivider({ children }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-px flex-1 bg-[var(--border)]" />
      <span className="text-xs text-[var(--muted-foreground)] font-medium uppercase tracking-wider">
        {children}
      </span>
      <div className="h-px flex-1 bg-[var(--border)]" />
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function TipCalculator() {
  // ── Core inputs ──
  const [billAmount, setBillAmount] = useState("");
  const [tipPercent, setTipPercent] = useState(18);
  const [customTip, setCustomTip] = useState("");
  const [useCustomTip, setUseCustomTip] = useState(false);
  const [serviceQuality, setServiceQuality] = useState(null); // highlight only
  const [numPeople, setNumPeople] = useState(1);
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const currencyRef = useRef(null);

  // ── Advanced ──
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [taxRate, setTaxRate] = useState("");
  const [serviceCharge, setServiceCharge] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [roundUp, setRoundUp] = useState(false);
  const [tipOnTax, setTipOnTax] = useState(false);
  const [splitEqually, setSplitEqually] = useState(true);
  const [customShares, setCustomShares] = useState([100]);

  // ── UI ──
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(true);
  const [activeTab, setActiveTab] = useState("facts");
  const [resultCopied, setResultCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  // ─── Hydrate history after mount (avoids SSR mismatch) ───────────────────
  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage; must run post-mount to avoid SSR mismatch
        setHistory(parsed.slice(0, HISTORY_LIMIT));
      }
    } catch {
      /* corrupted storage: ignore */
    }
  }, []);

  // ─── Close currency dropdown on outside click / Escape ───────────────────
  useEffect(() => {
    if (!currencyOpen) return;
    const onPointer = (e) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target)) {
        setCurrencyOpen(false);
      }
    };
    const onKey = (e) => e.key === "Escape" && setCurrencyOpen(false);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [currencyOpen]);

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const handlePeopleChange = useCallback((n) => {
    const count = Math.min(MAX_PEOPLE, Math.max(1, n));
    setNumPeople(count);
    setCustomShares(equalShares(count)); // keep shares valid (sum = 100)
  }, []);

  const selectPreset = (value) => {
    setTipPercent(value);
    setServiceQuality(null);
    setUseCustomTip(false);
  };

  const selectQuality = (i) => {
    if (serviceQuality === i) {
      setServiceQuality(null);
      return;
    }
    setServiceQuality(i);
    setTipPercent(SERVICE_LEVELS[i].tip);
    setUseCustomTip(false);
  };

  const handleCustomTip = (v) => {
    const n = parseFloat(v);
    setCustomTip(Number.isFinite(n) && n > 100 ? "100" : v);
    setServiceQuality(null);
  };

  const updateShare = (index, raw) => {
    const n = Math.min(100, Math.max(0, Number(raw) || 0));
    setCustomShares((prev) => prev.map((s, i) => (i === index ? n : s)));
  };

  // ─── Calculations (single source of truth) ───────────────────────────────
  const calc = useMemo(() => {
    const bill = toNum(billAmount);
    const tax = Math.min(100, toNum(taxRate));
    const svc = Math.min(100, toNum(serviceCharge));
    const activeTip = useCustomTip
      ? Math.min(100, toNum(customTip))
      : tipPercent;

    const discount = Math.min(bill, toNum(discountAmount));
    const discountedBill = bill - discount;
    const taxAmount = discountedBill * (tax / 100);
    const svcChargeAmount = discountedBill * (svc / 100);
    const tipBase = tipOnTax ? discountedBill + taxAmount : discountedBill;
    const tipAmount = tipBase * (activeTip / 100);
    const totalBill = discountedBill + taxAmount + svcChargeAmount + tipAmount;

    const people = Math.max(1, numPeople);
    const isCustomSplit = !splitEqually && people > 1;

    let perPerson = totalBill / people;
    let personAmounts = [];
    let effectiveTotal = totalBill;
    let shareSum = 100;

    if (isCustomSplit) {
      shareSum = customShares.reduce((a, b) => a + b, 0);
      const divisor = shareSum || 1;
      personAmounts = customShares.map((s) => {
        const amt = (s / divisor) * totalBill;
        return roundUp ? safeCeil(amt) : amt;
      });
      effectiveTotal = personAmounts.reduce((a, b) => a + b, 0);
    } else if (roundUp) {
      perPerson = safeCeil(perPerson);
      effectiveTotal = perPerson * people;
    }

    return {
      bill,
      discount,
      discountedBill,
      taxAmount,
      svcChargeAmount,
      tipAmount,
      totalBill,
      perPerson,
      effectiveTotal,
      activeTip,
      personAmounts,
      isCustomSplit,
      shareSum,
      extraFromRounding: round2(effectiveTotal - totalBill),
      discountCapped: toNum(discountAmount) > bill && bill > 0,
    };
  }, [
    billAmount,
    taxRate,
    serviceCharge,
    discountAmount,
    tipPercent,
    customTip,
    useCustomTip,
    tipOnTax,
    numPeople,
    roundUp,
    splitEqually,
    customShares,
  ]);

  const hasBill = calc.bill > 0;
  const shareSumInvalid =
    calc.isCustomSplit && Math.round(calc.shareSum) !== 100;

  // ─── Actions ──────────────────────────────────────────────────────────────
  const loadSampleData = () => {
    setBillAmount("2450.00");
    setCurrency(CURRENCIES[0]);
    setTipPercent(20);
    setServiceQuality(3); // "Great" = 20%, consistent with tipPercent
    setUseCustomTip(false);
    setCustomTip("");
    handlePeopleChange(4);
    setTaxRate("5");
    setServiceCharge("10");
    setDiscountAmount("250.00");
    setRoundUp(true);
    setTipOnTax(false);
    setSplitEqually(true);
    setShowAdvanced(true);
  };

  const resetAll = () => {
    setBillAmount("");
    setTipPercent(18);
    setCustomTip("");
    setUseCustomTip(false);
    setServiceQuality(null);
    handlePeopleChange(1);
    setTaxRate("");
    setServiceCharge("");
    setDiscountAmount("");
    setRoundUp(false);
    setTipOnTax(false);
    setSplitEqually(true);
    setShowAdvanced(false);
  };

  const persistHistory = (next) => {
    setHistory(next);
    try {
      if (next.length) localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      else localStorage.removeItem(HISTORY_KEY);
    } catch {
      /* storage unavailable (private mode / quota): keep in-memory only */
    }
  };

  const saveToHistory = () => {
    if (!hasBill) return;
    const entry = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      bill: calc.bill,
      tip: calc.activeTip,
      tipAmount: calc.tipAmount,
      total: calc.effectiveTotal,
      perPerson: calc.perPerson,
      people: numPeople,
      customSplit: calc.isCustomSplit,
      currency: currency.code,
      symbol: currency.symbol,
      decimals: currency.decimals,
    };
    persistHistory([entry, ...history].slice(0, HISTORY_LIMIT));
    setShowHistory(true);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const removeHistoryItem = (id) =>
    persistHistory(history.filter((h) => h.id !== id));

  const copySummary = async () => {
    const f = (v) => fmt(v, currency);
    const text = [
      "=== Tip Calculator Summary ===",
      `Bill Amount: ${f(calc.bill)}`,
      calc.discount > 0 ? `Discount: -${f(calc.discount)}` : null,
      calc.taxAmount > 0 ? `Tax: +${f(calc.taxAmount)}` : null,
      calc.svcChargeAmount > 0
        ? `Service Charge: +${f(calc.svcChargeAmount)}`
        : null,
      `Tip (${calc.activeTip}%): +${f(calc.tipAmount)}`,
      calc.extraFromRounding > 0
        ? `Rounding: +${f(calc.extraFromRounding)}`
        : null,
      `Total: ${f(calc.effectiveTotal)}`,
      numPeople > 1 && !calc.isCustomSplit
        ? `Per Person (${numPeople} people): ${f(calc.perPerson)}`
        : null,
      ...(calc.isCustomSplit
        ? calc.personAmounts.map(
            (a, i) => `Person ${i + 1} (${customShares[i]}%): ${f(a)}`,
          )
        : []),
      "Generated by ToolsTrek Tip Calculator",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setResultCopied(true);
      setTimeout(() => setResultCopied(false), 2500);
    } catch {
      /* clipboard blocked: fail silently */
    }
  };

  const f = (v) => fmt(v, currency);
  const show = (v) => (hasBill ? v : 0);

  const breakdownRows = [
    { label: "Bill Amount", value: f(calc.bill), show: true },
    {
      label: "Discount",
      value: `-${f(calc.discount)}`,
      show: calc.discount > 0,
      color: "text-green-500",
    },
    {
      label: `Tax (${toNum(taxRate)}%)`,
      value: `+${f(calc.taxAmount)}`,
      show: calc.taxAmount > 0,
      color: "text-orange-500",
    },
    {
      label: `Service Charge (${toNum(serviceCharge)}%)`,
      value: `+${f(calc.svcChargeAmount)}`,
      show: calc.svcChargeAmount > 0,
      color: "text-blue-500",
    },
    {
      label: `Tip (${calc.activeTip}%)`,
      value: `+${f(calc.tipAmount)}`,
      show: true,
      color: "text-[var(--color-brandColor)]",
    },
    {
      label: "Rounding",
      value: `+${f(calc.extraFromRounding)}`,
      show: calc.extraFromRounding > 0,
    },
  ].filter((r) => r.show);

  return (
    <ToolPageShell widthClassName="max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
        {/* ═════════════════════════ LEFT COLUMN ═════════════════════════ */}
        <div className="space-y-5">
          {/* ── Calculator Card ── */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-[var(--card)] rounded-2xl border border-[var(--border)] p-5 sm:p-6 shadow-sm"
            aria-label="Bill details"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7c00fe] to-[#4635b1] flex items-center justify-center shadow-lg shadow-purple-500/25">
                  <UtensilsCrossed size={16} className="text-white" />
                </div>
                <h2 className="font-semibold text-base">Bill Details</h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={loadSampleData}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--muted)] hover:bg-[var(--accent)] border border-[var(--border)] transition-all"
                >
                  <FlaskConical size={12} />
                  Sample
                </button>
                <button
                  type="button"
                  onClick={resetAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--muted)] hover:bg-[var(--accent)] border border-[var(--border)] transition-all"
                >
                  <RotateCcw size={12} />
                  Reset
                </button>
              </div>
            </div>

            {/* Currency + Bill */}
            <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-3 mb-5">
              <div>
                <span className="block text-xs font-medium text-[var(--muted-foreground)] mb-1.5">
                  Currency
                </span>
                <div ref={currencyRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setCurrencyOpen((o) => !o)}
                    aria-haspopup="listbox"
                    aria-expanded={currencyOpen}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--muted)] hover:bg-[var(--accent)] transition-all text-sm font-medium"
                  >
                    <span>
                      {currency.symbol} {currency.code}
                    </span>
                    <ChevronDown
                      size={14}
                      className={`transition-transform ${currencyOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  <AnimatePresence>
                    {currencyOpen && (
                      <motion.ul
                        role="listbox"
                        initial={{ opacity: 0, y: 4, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 mt-1 z-50 w-64 bg-[var(--popover)] border border-[var(--border)] rounded-xl shadow-xl overflow-y-auto max-h-60"
                      >
                        {CURRENCIES.map((c) => (
                          <li
                            key={c.code}
                            role="option"
                            aria-selected={currency.code === c.code}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setCurrency(c);
                                setCurrencyOpen(false);
                              }}
                              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-[var(--accent)] transition-colors ${
                                currency.code === c.code
                                  ? "bg-[var(--accent)]"
                                  : ""
                              }`}
                            >
                              <span className="font-bold text-[var(--color-brandColor)] w-9 text-left shrink-0">
                                {c.symbol}
                              </span>
                              <span className="font-medium">{c.code}</span>
                              <span className="text-[var(--muted-foreground)] text-xs ml-auto truncate">
                                {c.name}
                              </span>
                            </button>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <NumberField
                id="tip-bill-amount"
                label="Bill Amount"
                placeholder="0.00"
                prefix={currency.symbol}
                value={billAmount}
                onChange={setBillAmount}
              />
            </div>

            {/* Service quality */}
            <div className="mb-5">
              <span className="block text-xs font-medium text-[var(--muted-foreground)] mb-2">
                Service Quality
                <span className="ml-2 font-normal">(auto-selects tip %)</span>
              </span>
              <div className="grid grid-cols-5 gap-2">
                {SERVICE_LEVELS.map((s, i) => (
                  <button
                    key={s.label}
                    type="button"
                    aria-pressed={serviceQuality === i}
                    onClick={() => selectQuality(i)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all text-center ${
                      serviceQuality === i
                        ? "border-[var(--color-brandColor)] bg-[var(--color-brandColor)]/10"
                        : "border-[var(--border)] hover:border-[var(--color-brandColor)]/40 bg-[var(--muted)]"
                    }`}
                  >
                    <span className="text-xl leading-none">{s.emoji}</span>
                    <span className="text-[10px] font-medium leading-none">
                      {s.label}
                    </span>
                    <span className="text-[10px] text-[var(--muted-foreground)] leading-none">
                      {s.tip}%
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tip presets / custom */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  Tip Percentage
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setUseCustomTip((v) => !v);
                    setServiceQuality(null);
                  }}
                  className="text-xs text-[var(--color-brandColor)] font-medium hover:underline"
                >
                  {useCustomTip ? "Use preset" : "Custom %"}
                </button>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {useCustomTip ? (
                  <motion.div
                    key="custom"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2 }}
                  >
                    <NumberField
                      id="tip-custom-percent"
                      label="Custom tip (%)"
                      placeholder="Enter custom tip %"
                      value={customTip}
                      onChange={handleCustomTip}
                      max={100}
                      suffixIcon={<Percent size={14} />}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="presets"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-3 sm:grid-cols-6 gap-2"
                  >
                    {TIP_PRESETS.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        aria-pressed={tipPercent === p.value}
                        onClick={() => selectPreset(p.value)}
                        className={`flex flex-col items-center py-2.5 px-1 rounded-xl border-2 transition-all ${
                          tipPercent === p.value
                            ? "border-[var(--color-brandColor)] bg-[var(--color-brandColor)]/10 text-[var(--color-brandColor)]"
                            : "border-[var(--border)] hover:border-[var(--color-brandColor)]/40 bg-[var(--muted)]"
                        }`}
                      >
                        <span className="font-bold text-sm">{p.label}</span>
                        <span className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                          {p.desc}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* People */}
            <div className="mb-5">
              <span className="block text-xs font-medium text-[var(--muted-foreground)] mb-2">
                Number of People
              </span>
              <div className="flex items-center gap-4">
                <NumberStepper
                  value={numPeople}
                  onChange={handlePeopleChange}
                  min={1}
                  max={MAX_PEOPLE}
                  label="people"
                />
                <div className="flex items-center gap-2 ml-2">
                  <Users size={14} className="text-[var(--muted-foreground)]" />
                  <span className="text-sm text-[var(--muted-foreground)]">
                    {numPeople === 1 ? "1 person" : `${numPeople} people`}
                  </span>
                </div>
              </div>
            </div>

            {/* Advanced toggle */}
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all ${
                showAdvanced
                  ? "border-[var(--color-brandColor)] bg-[var(--color-brandColor)]/5"
                  : "border-[var(--border)] hover:border-[var(--color-brandColor)]/40 bg-[var(--muted)]"
              }`}
            >
              <div className="flex items-center gap-2">
                <Settings2
                  size={15}
                  className={
                    showAdvanced
                      ? "text-[var(--color-brandColor)]"
                      : "text-[var(--muted-foreground)]"
                  }
                />
                <span className="text-sm font-medium">Advanced Options</span>
              </div>
              <ChevronDown
                size={15}
                className={`transition-transform ${showAdvanced ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence initial={false}>
              {showAdvanced && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 space-y-4">
                    <SectionDivider>Advanced Settings</SectionDivider>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <NumberField
                        id="tip-tax-rate"
                        label="Tax Rate (%)"
                        placeholder="e.g. 8.5"
                        value={taxRate}
                        onChange={setTaxRate}
                        max={100}
                        suffixIcon={<Percent size={13} />}
                      />
                      <NumberField
                        id="tip-service-charge"
                        label="Service Charge (%)"
                        placeholder="e.g. 10"
                        value={serviceCharge}
                        onChange={setServiceCharge}
                        max={100}
                        suffixIcon={<Percent size={13} />}
                      />
                      <NumberField
                        id="tip-discount"
                        label="Discount Amount"
                        placeholder="0.00"
                        prefix={currency.symbol}
                        value={discountAmount}
                        onChange={setDiscountAmount}
                      />
                    </div>

                    {calc.discountCapped && (
                      <p className="flex items-center gap-1.5 text-xs text-orange-500">
                        <AlertCircle size={12} />
                        Discount can&apos;t exceed the bill — capped at{" "}
                        {f(calc.bill)}.
                      </p>
                    )}

                    <div className="space-y-2">
                      <ToggleRow
                        label="Calculate tip on tax-inclusive amount"
                        sub="Tip is calculated after tax is added"
                        checked={tipOnTax}
                        onChange={() => setTipOnTax((v) => !v)}
                      />
                      <ToggleRow
                        label="Round up amounts"
                        sub="Each person pays a rounded-up amount"
                        checked={roundUp}
                        onChange={() => setRoundUp((v) => !v)}
                      />
                      <ToggleRow
                        label="Split bill equally"
                        sub="Turn off to set a custom percentage per person"
                        checked={splitEqually}
                        onChange={() => {
                          if (splitEqually)
                            setCustomShares(equalShares(numPeople));
                          setSplitEqually((v) => !v);
                        }}
                      />
                    </div>

                    <AnimatePresence initial={false}>
                      {!splitEqually && numPeople > 1 && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-1">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-medium text-[var(--muted-foreground)]">
                                Custom Split Percentages
                              </span>
                              <span
                                className={`text-xs font-semibold tabular-nums ${
                                  shareSumInvalid
                                    ? "text-orange-500"
                                    : "text-[var(--color-brandColor)]"
                                }`}
                              >
                                Total: {calc.shareSum}%
                              </span>
                            </div>
                            <div className="space-y-2">
                              {customShares.map((share, i) => (
                                <div
                                  key={i}
                                  className="flex items-center gap-3"
                                >
                                  <label
                                    htmlFor={`share-${i}`}
                                    className="text-xs text-[var(--muted-foreground)] w-16 shrink-0"
                                  >
                                    Person {i + 1}
                                  </label>
                                  <input
                                    id={`share-${i}`}
                                    type="number"
                                    inputMode="decimal"
                                    value={share}
                                    onChange={(e) =>
                                      updateShare(i, e.target.value)
                                    }
                                    onKeyDown={blockInvalidNumberKeys}
                                    onWheel={(e) => e.currentTarget.blur()}
                                    min="0"
                                    max="100"
                                    className="w-20 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brandColor)]/40"
                                  />
                                  <span className="text-xs text-[var(--muted-foreground)]">
                                    %
                                  </span>
                                  <div className="flex-1 h-1.5 rounded-full bg-[var(--border)] overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-[var(--color-brandColor)] transition-all"
                                      style={{
                                        width: `${Math.min(100, share)}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-2">
                              {shareSumInvalid ? (
                                <p className="flex items-center gap-1.5 text-xs text-orange-500">
                                  <AlertCircle size={12} />
                                  Shares don&apos;t add up to 100%. Amounts are
                                  scaled proportionally.
                                </p>
                              ) : (
                                <span />
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setCustomShares(equalShares(numPeople))
                                }
                                className="text-xs text-[var(--color-brandColor)] font-medium hover:underline shrink-0"
                              >
                                Reset to equal
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>

          {/* ── Info Tabs ── */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="bg-[var(--card)] rounded-2xl border border-[var(--border)] overflow-hidden shadow-sm"
          >
            <div
              className="flex border-b border-[var(--border)]"
              role="tablist"
            >
              {[
                {
                  id: "facts",
                  label: "Tipping Guide",
                  icon: <Lightbulb size={14} />,
                },
                { id: "faq", label: "FAQ", icon: <HelpCircle size={14} /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-5 py-3.5 text-sm font-medium transition-all border-b-2 -mb-px ${
                    activeTab === tab.id
                      ? "border-[var(--color-brandColor)] text-[var(--color-brandColor)]"
                      : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-5">
              <AnimatePresence mode="wait" initial={false}>
                {activeTab === "facts" ? (
                  <motion.div
                    key="facts"
                    role="tabpanel"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    {TIPPING_FACTS.map((fact) => (
                      <div
                        key={fact.title}
                        className="flex items-start gap-3 p-3.5 rounded-xl bg-[var(--muted)] border border-[var(--border)]"
                      >
                        <span className="text-2xl shrink-0" aria-hidden="true">
                          {fact.icon}
                        </span>
                        <div>
                          <div className="font-semibold text-sm mb-0.5">
                            {fact.title}
                          </div>
                          <div className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                            {fact.desc}
                          </div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key="faq"
                    role="tabpanel"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-2"
                  >
                    {FAQS.map((item) => (
                      <FAQItem key={item.q} q={item.q} a={item.a} />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.section>
        </div>

        {/* ═════════════════════════ RIGHT COLUMN ═════════════════════════ */}
        <div className="space-y-5">
          {/* ── Results ── */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="bg-[var(--card)] rounded-2xl border border-[var(--border)] p-5 shadow-sm"
            aria-label="Results"
            aria-live="polite"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7c00fe] to-[#4635b1] flex items-center justify-center shadow-md shadow-purple-500/25">
                  <Calculator size={14} className="text-white" />
                </div>
                <h2 className="font-semibold text-sm">Your Results</h2>
              </div>
              <button
                type="button"
                onClick={copySummary}
                disabled={!hasBill}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-[var(--border)] hover:bg-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {resultCopied ? (
                  <Check size={11} className="text-green-500" />
                ) : (
                  <Copy size={11} />
                )}
                {resultCopied ? "Copied!" : "Copy"}
              </button>
            </div>

            {/* Inline empty-state hint (does NOT cover the results) */}
            {!hasBill && (
              <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)] px-4 py-3">
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                  Enter a bill amount to see your tip and total.
                </p>
                <button
                  type="button"
                  onClick={loadSampleData}
                  className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--color-brandColor)]/10 text-[var(--color-brandColor)] text-xs font-medium hover:bg-[var(--color-brandColor)]/20 transition-all"
                >
                  <FlaskConical size={12} />
                  Try sample
                </button>
              </div>
            )}

            <div className="space-y-3 mb-5">
              <ResultCard
                label="Tip Amount"
                value={f(show(calc.tipAmount))}
                sub={`${calc.activeTip}% tip rate`}
                dimmed={!hasBill}
              />
              <ResultCard
                label="Total Bill"
                value={f(show(calc.effectiveTotal))}
                highlight
                sub={roundUp ? "Rounded up" : "Exact amount"}
                dimmed={!hasBill}
              />
              {numPeople > 1 && !calc.isCustomSplit && (
                <ResultCard
                  label={`Per Person (÷${numPeople})`}
                  value={f(show(calc.perPerson))}
                  sub={`${numPeople} people splitting equally`}
                  dimmed={!hasBill}
                />
              )}
            </div>

            {/* Breakdown */}
            <div className="space-y-2 mb-5">
              <SectionDivider>Breakdown</SectionDivider>
              {breakdownRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between text-sm py-1"
                >
                  <span className="text-[var(--muted-foreground)]">
                    {row.label}
                  </span>
                  <span
                    className={`font-medium tabular-nums ${row.color || ""}`}
                  >
                    {hasBill ? row.value : f(0)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                <span className="font-semibold text-sm">Total</span>
                <span className="font-bold text-base text-[var(--color-brandColor)] tabular-nums">
                  {f(show(calc.effectiveTotal))}
                </span>
              </div>
            </div>

            {/* Custom split breakdown */}
            <AnimatePresence initial={false}>
              {calc.isCustomSplit && hasBill && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden mb-5"
                >
                  <div className="pt-2 space-y-1">
                    <SectionDivider>Custom Split</SectionDivider>
                    {calc.personAmounts.map((amt, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-sm py-1"
                      >
                        <span className="text-[var(--muted-foreground)]">
                          Person {i + 1} ({customShares[i]}%)
                        </span>
                        <span className="font-semibold tabular-nums">
                          {f(amt)}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={saveToHistory}
              disabled={!hasBill}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#7c00fe] to-[#4635b1] text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-purple-500/25"
            >
              {saved ? <Check size={15} /> : <History size={15} />}
              {saved ? "Saved" : "Save to History"}
            </button>
          </motion.section>

          {/* ── History ── */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="bg-[var(--card)] rounded-2xl border border-[var(--border)] overflow-hidden shadow-sm"
          >
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              aria-expanded={showHistory}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-[var(--accent)] transition-colors"
            >
              <div className="flex items-center gap-2">
                <History size={16} className="text-[var(--color-brandColor)]" />
                <span className="font-semibold text-sm">Recent History</span>
                {history.length > 0 && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-[var(--color-brandColor)]/10 text-[var(--color-brandColor)]">
                    {history.length}
                  </span>
                )}
              </div>
              <ChevronDown
                size={15}
                className={`transition-transform text-[var(--muted-foreground)] ${showHistory ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence initial={false}>
              {showHistory && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-[var(--border)]">
                    {history.length === 0 ? (
                      <div className="px-5 py-8 text-center">
                        <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-[var(--muted)] flex items-center justify-center">
                          <Clock
                            size={18}
                            className="text-[var(--muted-foreground)]"
                          />
                        </div>
                        <p className="text-sm text-[var(--muted-foreground)]">
                          No history yet. Save a calculation to see it here.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center justify-end px-5 py-2 border-b border-[var(--border)]">
                          <button
                            type="button"
                            onClick={() => persistHistory([])}
                            className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 transition-colors"
                          >
                            <Trash2 size={11} />
                            Clear all
                          </button>
                        </div>
                        <ul className="divide-y divide-[var(--border)] max-h-72 overflow-y-auto">
                          {history.map((entry) => {
                            const cur = {
                              symbol: entry.symbol ?? "",
                              decimals: entry.decimals ?? 2,
                            };
                            return (
                              <li
                                key={entry.id}
                                className="group px-5 py-3 hover:bg-[var(--accent)] transition-colors"
                              >
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-medium px-1.5 py-0.5 rounded-md bg-[var(--muted)] border border-[var(--border)]">
                                      {entry.tip}%
                                    </span>
                                    <span className="text-xs text-[var(--muted-foreground)]">
                                      {entry.people > 1
                                        ? `${entry.people} people`
                                        : "1 person"}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs text-[var(--muted-foreground)]">
                                      {entry.date}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removeHistoryItem(entry.id)
                                      }
                                      aria-label="Delete this entry"
                                      className="text-[var(--muted-foreground)] hover:text-red-500 transition-colors"
                                    >
                                      <X size={13} />
                                    </button>
                                  </div>
                                </div>
                                <div className="flex items-center justify-between">
                                  <div className="text-xs text-[var(--muted-foreground)]">
                                    Bill:{" "}
                                    <span className="font-medium text-[var(--foreground)]">
                                      {fmt(entry.bill, cur)}
                                    </span>{" "}
                                    + tip:{" "}
                                    <span className="font-medium text-[var(--color-brandColor)]">
                                      {fmt(entry.tipAmount, cur)}
                                    </span>
                                  </div>
                                  <span className="font-bold text-sm tabular-nums">
                                    {fmt(entry.total, cur)}
                                  </span>
                                </div>
                                {entry.people > 1 && (
                                  <div className="text-xs text-[var(--muted-foreground)] mt-0.5">
                                    {entry.customSplit ? (
                                      "Custom split"
                                    ) : (
                                      <>
                                        Each pays:{" "}
                                        <span className="font-semibold text-[var(--foreground)]">
                                          {fmt(entry.perPerson, cur)}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>

          {/* ── Tip Rate Guide ── */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.35 }}
            className="bg-gradient-to-br from-[#7c00fe]/5 to-[#4635b1]/5 rounded-2xl border border-[var(--color-brandColor)]/20 p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp
                size={15}
                className="text-[var(--color-brandColor)]"
              />
              <h2 className="font-semibold text-sm">Tip Rate Guide</h2>
            </div>
            <div className="space-y-2">
              {TIP_PRESETS.map((p) => {
                const active = !useCustomTip && tipPercent === p.value;
                return (
                  <div key={p.value} className="flex items-center gap-3">
                    <span
                      className={`text-xs w-8 text-[var(--color-brandColor)] tabular-nums ${
                        active ? "font-extrabold" : "font-bold"
                      }`}
                    >
                      {p.label}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-[var(--border)] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(p.value / 25) * 100}%` }}
                        transition={{
                          duration: 0.8,
                          delay: 0.4 + p.value * 0.01,
                        }}
                        className={`h-full rounded-full bg-gradient-to-r from-[#7c00fe] to-[#4635b1] ${
                          active ? "" : "opacity-50"
                        }`}
                      />
                    </div>
                    <span className="text-xs text-[var(--muted-foreground)] w-24 text-right">
                      {p.desc}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.section>
        </div>
      </div>

      {/* ── Bottom Info Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.45 }}
        className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        {[
          {
            icon: (
              <Globe size={18} className="text-[var(--color-brandColor)]" />
            ),
            title: "Global Currencies",
            desc: `Supports ${CURRENCIES.length} world currencies for dining anywhere`,
          },
          {
            icon: (
              <Users size={18} className="text-[var(--color-brandColor)]" />
            ),
            title: "Group Split",
            desc: "Split bills equally or with custom percentages per person",
          },
          {
            icon: <Star size={18} className="text-[var(--color-brandColor)]" />,
            title: "Smart Suggestions",
            desc: "Rate service quality and get instant tip recommendations",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="flex items-start gap-3 p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)]"
          >
            <div className="w-9 h-9 rounded-xl bg-[var(--color-brandColor)]/10 flex items-center justify-center shrink-0">
              {item.icon}
            </div>
            <div>
              <div className="font-semibold text-sm mb-0.5">{item.title}</div>
              <div className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                {item.desc}
              </div>
            </div>
          </div>
        ))}
      </motion.div>
    </ToolPageShell>
  );
}
