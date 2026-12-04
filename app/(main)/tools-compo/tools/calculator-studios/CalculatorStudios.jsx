"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  Banknote,
  Clock3,
  FlaskConical,
  Gauge,
  Landmark,
  RotateCcw,
  Wifi,
  Zap,
} from "lucide-react";
import StudioPage from "../StudioPage";
import {
  NumberField,
  PrimaryButton,
  SelectField,
  StudioCard,
  StudioStat,
} from "../StudioUI";

const LINKS = {
  gdp: "/tools/gdp-calculator",
  bandwidth: "/tools/bandwidth-calculator",
  electricity: "/tools/electricity-calculator",
};

const CURRENCIES = [
  { value: "BDT", label: "Bangladesh · BDT (৳)", symbol: "৳" },
  { value: "INR", label: "India · INR (₹)", symbol: "₹" },
  { value: "PKR", label: "Pakistan · PKR (Rs)", symbol: "Rs " },
  { value: "NPR", label: "Nepal · NPR (रू)", symbol: "रू" },
  { value: "USD", label: "United States · USD ($)", symbol: "$" },
  { value: "GBP", label: "United Kingdom · GBP (£)", symbol: "£" },
  { value: "EUR", label: "Euro area · EUR (€)", symbol: "€" },
  { value: "AED", label: "United Arab Emirates · AED (د.إ)", symbol: "د.إ " },
];

const GDP_SCALES = {
  units: { label: "units", factor: 1 },
  thousand: { label: "thousand", factor: 1_000 },
  lakh: { label: "lakh", factor: 100_000 },
  million: { label: "million", factor: 1_000_000 },
  crore: { label: "crore", factor: 10_000_000 },
  billion: { label: "billion", factor: 1_000_000_000 },
  trillion: { label: "trillion", factor: 1_000_000_000_000 },
};

const CURRENCY_OPTIONS = CURRENCIES.map(({ value, label }) => ({ value, label }));
const GDP_SCALE_OPTIONS = Object.entries(GDP_SCALES).map(([value, unit]) => ({
  value,
  label: unit.label[0].toUpperCase() + unit.label.slice(1),
}));

const formatNumber = (value, places = 2) =>
  Number.isFinite(value)
    ? value.toLocaleString("en-US", { maximumFractionDigits: places })
    : "—";

function formatMoney(value, currency) {
  const symbol = CURRENCIES.find((item) => item.value === currency)?.symbol ?? `${currency} `;
  return `${symbol}${formatNumber(value)}`;
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  if (seconds < 1) return `${formatNumber(seconds * 1_000, 2)} ms`;

  const units = [
    ["year", 31_536_000],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  let remaining = seconds;
  const parts = [];
  for (const [label, size] of units) {
    if (remaining >= size) {
      const amount = Math.floor(remaining / size);
      remaining -= amount * size;
      parts.push(`${formatNumber(amount, 0)} ${label}${amount === 1 ? "" : "s"}`);
      if (parts.length === 2) break;
    }
  }
  if (parts.length < 2 && remaining >= 1) {
    parts.push(`${formatNumber(remaining, remaining < 10 ? 1 : 0)} sec`);
  }
  return parts.join(" ") || "< 1 sec";
}

function ToolIntro({ icon: Icon, eyebrow, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="rounded-xl bg-purple-100 p-2.5 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div>
        <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-purple-700 dark:text-purple-300">
          {eyebrow}
        </div>
        <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
          {title}
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

function FormActions({ onReset, onDemo, demoLabel }) {
  return (
    <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:items-center">
      <button
        type="button"
        onClick={onReset}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Clear fields
      </button>
      <PrimaryButton onClick={onDemo} className="min-h-11 sm:flex-1">
        <FlaskConical className="h-4 w-4" aria-hidden="true" />
        {demoLabel}
      </PrimaryButton>
    </div>
  );
}

function FormulaCard({ icon: Icon, title, formula, children }) {
  return (
    <StudioCard className="p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-purple-500" aria-hidden="true" />
        <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
      </div>
      <p className="mt-3 rounded-xl bg-slate-50 p-3 font-mono text-sm leading-6 text-slate-700 dark:bg-slate-950 dark:text-slate-200">
        {formula}
      </p>
      <div className="mt-3 space-y-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
        {children}
      </div>
    </StudioCard>
  );
}

function CurrencySelect({ value, onChange, id = "currency" }) {
  return (
    <SelectField
      id={id}
      label="Country and currency"
      value={value}
      onChange={onChange}
      options={CURRENCY_OPTIONS}
    />
  );
}

function OutputRow({ label, value, emphasis = false }) {
  return (
    <div className={`flex items-start justify-between gap-4 py-3 ${emphasis ? "border-t border-slate-200 dark:border-slate-700" : "border-b border-slate-100 dark:border-slate-800"}`}>
      <span className={`text-sm ${emphasis ? "font-bold text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400"}`}>
        {label}
      </span>
      <span className={`text-right tabular-nums ${emphasis ? "font-extrabold text-purple-700 dark:text-purple-300" : "font-semibold text-slate-800 dark:text-slate-100"}`}>
        {value}
      </span>
    </div>
  );
}

function WaitingPanel({ children }) {
  return (
    <StudioCard className="flex min-h-40 flex-col items-center justify-center p-6 text-center">
      <Activity className="h-6 w-6 text-slate-300 dark:text-slate-600" aria-hidden="true" />
      <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
        {children}
      </p>
    </StudioCard>
  );
}

export function GDPCalculator() {
  const [currency, setCurrency] = useState("BDT");
  const [scale, setScale] = useState("crore");
  const [values, setValues] = useState({
    consumption: "",
    investment: "",
    government: "",
    exports: "",
    imports: "",
    population: "",
  });
  const [demoLoaded, setDemoLoaded] = useState(false);

  const setValue = (key, value) => {
    setDemoLoaded(false);
    setValues((current) => ({ ...current, [key]: value }));
  };

  const result = useMemo(() => {
    const required = ["consumption", "investment", "government", "exports", "imports"];
    if (required.some((key) => values[key] === "")) return null;
    const amounts = Object.fromEntries(required.map((key) => [key, Number(values[key])]));
    if (Object.values(amounts).some((amount) => !Number.isFinite(amount) || amount < 0)) {
      return { error: "Enter finite, non-negative values for each GDP component." };
    }
    const total = amounts.consumption + amounts.investment + amounts.government + amounts.exports - amounts.imports;
    const population = values.population === "" ? null : Number(values.population);
    const populationError = values.population !== "" && (!Number.isFinite(population) || population <= 0);
    const scaleFactor = GDP_SCALES[scale].factor;
    return {
      amounts,
      total,
      netExports: amounts.exports - amounts.imports,
      population: populationError ? null : population,
      populationError,
      perCapita: populationError || !population ? null : (total * scaleFactor) / population,
    };
  }, [values, scale]);

  const reset = () => {
    setCurrency("BDT");
    setScale("crore");
    setValues({ consumption: "", investment: "", government: "", exports: "", imports: "", population: "" });
    setDemoLoaded(false);
  };

  const loadDemo = () => {
    setCurrency("BDT");
    setScale("crore");
    setValues({ consumption: "2650000", investment: "850000", government: "730000", exports: "650000", imports: "780000", population: "173000000" });
    setDemoLoaded(true);
  };

  const scaleLabel = GDP_SCALES[scale].label;
  const amount = (value) => `${formatMoney(value, currency)} ${scaleLabel}`;

  return (
    <StudioPage title="GDP Calculator" category="Calculator" href={LINKS.gdp}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StudioStat label="Estimated GDP" value={result && !result.error ? amount(result.total) : "—"} detail="Expenditure approach" icon={Landmark} />
        <StudioStat label="Net exports" value={result && !result.error ? amount(result.netExports) : "—"} detail="Exports minus imports" icon={Activity} />
        <StudioStat label="GDP per capita" value={result && !result.error && result.perCapita !== null ? formatMoney(result.perCapita, currency) : "—"} detail="Uses optional population" icon={Banknote} />
        <StudioStat label="Currency" value={currency} detail={`Amounts entered in ${scaleLabel}`} icon={Gauge} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <StudioCard className="p-5 sm:p-6">
          <ToolIntro icon={Landmark} eyebrow="Expenditure approach" title="Enter the GDP components" description="Use one currency, scale, country and time period for every amount. Bangladesh and crore are selected first." />
          <div className="grid gap-4 sm:grid-cols-2">
            <CurrencySelect value={currency} onChange={setCurrency} id="gdp-currency" />
            <SelectField id="gdp-scale" label="Amount scale" value={scale} onChange={setScale} options={GDP_SCALE_OPTIONS} />
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <NumberField id="gdp-consumption" label="Consumption (C)" value={values.consumption} onChange={(value) => setValue("consumption", value)} min="0" step="any" help="Household spending on final goods and services." />
            <NumberField id="gdp-investment" label="Investment (I)" value={values.investment} onChange={(value) => setValue("investment", value)} min="0" step="any" help="Business investment and residential construction." />
            <NumberField id="gdp-government" label="Government spending (G)" value={values.government} onChange={(value) => setValue("government", value)} min="0" step="any" />
            <NumberField id="gdp-exports" label="Exports (X)" value={values.exports} onChange={(value) => setValue("exports", value)} min="0" step="any" />
            <NumberField id="gdp-imports" label="Imports (M)" value={values.imports} onChange={(value) => setValue("imports", value)} min="0" step="any" />
            <NumberField id="gdp-population" label="Population (optional)" value={values.population} onChange={(value) => setValue("population", value)} min="1" step="1" help="Enter the matching population to estimate GDP per person." />
          </div>
          <FormActions onReset={reset} onDemo={loadDemo} demoLabel="Load Bangladesh example" />
          {demoLoaded && <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">Illustrative Bangladesh example values are loaded. They are not an official national account estimate.</p>}
        </StudioCard>

        <div className="space-y-6">
          {result && result.error ? (
            <StudioCard className="p-5"><p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{result.error}</p></StudioCard>
          ) : result ? (
            <StudioCard className="p-5 sm:p-6">
              <div className="mb-2 flex items-center gap-2"><Activity className="h-4 w-4 text-purple-500" aria-hidden="true" /><h2 className="text-base font-bold text-slate-900 dark:text-white">GDP breakdown</h2></div>
              <OutputRow label="Consumption (C)" value={amount(result.amounts.consumption)} />
              <OutputRow label="Investment (I)" value={amount(result.amounts.investment)} />
              <OutputRow label="Government spending (G)" value={amount(result.amounts.government)} />
              <OutputRow label="Net exports (X − M)" value={amount(result.netExports)} />
              <OutputRow label="Estimated GDP" value={amount(result.total)} emphasis />
              {result.populationError && <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">Population must be greater than zero to calculate GDP per capita.</p>}
              {result.total < 0 && <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">The inputs produce a negative estimate. Review the period and make sure every component uses the same scale.</p>}
            </StudioCard>
          ) : (
            <WaitingPanel>Enter all five components to see the GDP estimate and expenditure breakdown. No sample values are loaded unless you choose the Bangladesh example.</WaitingPanel>
          )}

          <FormulaCard icon={Landmark} title="Method and interpretation" formula="GDP = C + I + G + (X − M)">
            <p><strong>C</strong> is private consumption, <strong>I</strong> is investment, <strong>G</strong> is government final expenditure, and <strong>X − M</strong> is net exports.</p>
            <p>Enter nominal or real values consistently for the same period. Imports are subtracted because they are included in spending but produced outside the country.</p>
            <p>GDP per capita divides the resulting total by the population you enter. It is an average output measure, not household income or a measure of income distribution.</p>
          </FormulaCard>
        </div>
      </div>
    </StudioPage>
  );
}

const DATA_UNITS = {
  B: { label: "Bytes", factor: 1 },
  kB: { label: "Kilobytes (kB)", factor: 1_000 },
  MB: { label: "Megabytes (MB)", factor: 1_000_000 },
  GB: { label: "Gigabytes (GB)", factor: 1_000_000_000 },
  TB: { label: "Terabytes (TB)", factor: 1_000_000_000_000 },
};
const SPEED_UNITS = {
  Kbps: { label: "Kbps", factor: 1_000 },
  Mbps: { label: "Mbps", factor: 1_000_000 },
  Gbps: { label: "Gbps", factor: 1_000_000_000 },
};
const DATA_OPTIONS = Object.entries(DATA_UNITS).map(([value, unit]) => ({ value, label: unit.label }));
const SPEED_OPTIONS = Object.keys(SPEED_UNITS).map((value) => ({ value, label: value }));
const DIRECTION_OPTIONS = [
  { value: "download", label: "Download" },
  { value: "upload", label: "Upload" },
];

export function BandwidthCalculator() {
  const [size, setSize] = useState("");
  const [sizeUnit, setSizeUnit] = useState("GB");
  const [speed, setSpeed] = useState("");
  const [speedUnit, setSpeedUnit] = useState("Mbps");
  const [overhead, setOverhead] = useState("");
  const [direction, setDirection] = useState("download");
  const [demoLoaded, setDemoLoaded] = useState(false);

  const result = useMemo(() => {
    if (size === "" || speed === "") return null;
    const dataSize = Number(size);
    const linkSpeed = Number(speed);
    const overheadPercent = overhead === "" ? 0 : Number(overhead);
    if (!Number.isFinite(dataSize) || dataSize <= 0 || !Number.isFinite(linkSpeed) || linkSpeed <= 0) {
      return { error: "File size and connection speed must both be greater than zero." };
    }
    if (!Number.isFinite(overheadPercent) || overheadPercent < 0 || overheadPercent >= 100) {
      return { error: "Overhead must be at least 0% and less than 100%." };
    }
    const totalBits = dataSize * DATA_UNITS[sizeUnit].factor * 8;
    const idealBitsPerSecond = linkSpeed * SPEED_UNITS[speedUnit].factor;
    const effectiveBitsPerSecond = idealBitsPerSecond * (1 - overheadPercent / 100);
    const idealSeconds = totalBits / idealBitsPerSecond;
    const estimatedSeconds = totalBits / effectiveBitsPerSecond;
    if (![idealSeconds, estimatedSeconds, effectiveBitsPerSecond].every(Number.isFinite)) {
      return { error: "These values exceed the supported calculation range. Try smaller values." };
    }
    return { idealSeconds, estimatedSeconds, effectiveBitsPerSecond, overheadPercent };
  }, [size, sizeUnit, speed, speedUnit, overhead]);

  const reset = () => {
    setSize(""); setSizeUnit("GB"); setSpeed(""); setSpeedUnit("Mbps"); setOverhead(""); setDirection("download"); setDemoLoaded(false);
  };
  const loadDemo = () => {
    setSize("10"); setSizeUnit("GB"); setSpeed("20"); setSpeedUnit("Mbps"); setOverhead("10"); setDirection("download"); setDemoLoaded(true);
  };
  const setInput = (setter) => (value) => { setDemoLoaded(false); setter(value); };
  const ready = result && !result.error;

  return (
    <StudioPage title="Bandwidth Calculator" category="Calculator" href={LINKS.bandwidth}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StudioStat label="Estimated transfer time" value={ready ? formatDuration(result.estimatedSeconds) : "—"} detail={direction === "download" ? "Download estimate" : "Upload estimate"} icon={Clock3} />
        <StudioStat label="Ideal link time" value={ready ? formatDuration(result.idealSeconds) : "—"} detail="Before overhead adjustment" icon={Activity} />
        <StudioStat label="Effective throughput" value={ready ? `${formatNumber(result.effectiveBitsPerSecond / 1_000_000, 2)} Mbps` : "—"} detail="After overhead adjustment" icon={Gauge} />
        <StudioStat label="Protocol overhead" value={ready ? `${formatNumber(result.overheadPercent, 1)}%` : "—"} detail="Optional efficiency estimate" icon={ArrowDownToLine} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <StudioCard className="p-5 sm:p-6">
          <ToolIntro icon={Wifi} eyebrow="Data transfer planning" title="Estimate a transfer" description="Enter a file or dataset size and the advertised connection rate. All size and speed fields start empty." />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField id="bandwidth-size" label="Data size" value={size} onChange={setInput(setSize)} min="0" step="any" />
            <SelectField id="bandwidth-size-unit" label="Size unit" value={sizeUnit} onChange={setInput(setSizeUnit)} options={DATA_OPTIONS} />
            <NumberField id="bandwidth-speed" label="Connection speed" value={speed} onChange={setInput(setSpeed)} min="0" step="any" />
            <SelectField id="bandwidth-speed-unit" label="Speed unit" value={speedUnit} onChange={setInput(setSpeedUnit)} options={SPEED_OPTIONS} />
            <SelectField id="bandwidth-direction" label="Transfer direction" value={direction} onChange={setDirection} options={DIRECTION_OPTIONS} />
            <NumberField id="bandwidth-overhead" label="Estimated overhead (optional)" value={overhead} onChange={setInput(setOverhead)} min="0" max="99.9" step="any" unit="%" help="Leave blank to use 0%. Apply a lower effective rate for protocol overhead or network contention." />
          </div>
          {result?.error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{result.error}</p>}
          <FormActions onReset={reset} onDemo={loadDemo} demoLabel="Load 10 GB example" />
          {demoLoaded && <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">Illustrative example loaded: 10 GB over a 20 Mbps link with 10% estimated overhead.</p>}
        </StudioCard>

        <div className="space-y-6">
          {ready ? (
            <StudioCard className="p-5 sm:p-6">
              <div className="mb-2 flex items-center gap-2"><Clock3 className="h-4 w-4 text-purple-500" aria-hidden="true" /><h2 className="text-base font-bold text-slate-900 dark:text-white">Transfer estimate</h2></div>
              <OutputRow label="Data to transfer" value={`${formatNumber(Number(size))} ${sizeUnit}`} />
              <OutputRow label="Advertised connection" value={`${formatNumber(Number(speed))} ${speedUnit}`} />
              <OutputRow label="Effective rate" value={`${formatNumber(result.effectiveBitsPerSecond / SPEED_UNITS[speedUnit].factor, 2)} ${speedUnit}`} />
              <OutputRow label="Ideal time" value={formatDuration(result.idealSeconds)} />
              <OutputRow label="Estimated time" value={formatDuration(result.estimatedSeconds)} emphasis />
            </StudioCard>
          ) : (
            result?.error ? <StudioCard className="p-5"><p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{result.error}</p></StudioCard> : <WaitingPanel>Add a positive data size and connection speed to calculate the ideal and overhead-adjusted transfer time.</WaitingPanel>
          )}

          <FormulaCard icon={Wifi} title="How the estimate works" formula="Time (seconds) = file bytes × 8 ÷ effective bits per second">
            <p>Connection speeds are measured in bits per second, while file sizes are measured in bytes. The calculation converts bytes to bits before dividing by speed.</p>
            <p>Units here are decimal: 1 MB = 1,000,000 bytes and 1 Mbps = 1,000,000 bits per second. Overhead reduces the advertised rate by the percentage you enter.</p>
            <p>This is a planning estimate. Wi-Fi quality, server limits, congestion, protocol behavior and other network conditions can increase real transfer time.</p>
          </FormulaCard>
        </div>
      </div>
    </StudioPage>
  );
}

export function ElectricityCalculator() {
  const [currency, setCurrency] = useState("BDT");
  const [values, setValues] = useState({ watts: "", quantity: "", hours: "", days: "", tariff: "", tax: "" });
  const [demoLoaded, setDemoLoaded] = useState(false);
  const setValue = (key, value) => { setDemoLoaded(false); setValues((current) => ({ ...current, [key]: value })); };

  const result = useMemo(() => {
    const required = ["watts", "quantity", "hours", "days", "tariff"];
    if (required.some((key) => values[key] === "")) return null;
    const wattage = Number(values.watts);
    const quantity = Number(values.quantity);
    const hours = Number(values.hours);
    const days = Number(values.days);
    const tariff = Number(values.tariff);
    const tax = values.tax === "" ? 0 : Number(values.tax);
    if (![wattage, quantity, hours, days, tariff, tax].every(Number.isFinite) || wattage <= 0 || quantity <= 0 || hours < 0 || hours > 24 || days <= 0 || days > 366 || tariff < 0 || tax < 0 || tax > 100) {
      return { error: "Use positive wattage, quantity and billing days; hours must be 0–24, and optional tax must be 0–100%." };
    }
    const dailyKwh = (wattage * quantity * hours) / 1_000;
    const periodKwh = dailyKwh * days;
    const energyCharge = periodKwh * tariff;
    const taxAmount = energyCharge * (tax / 100);
    return { dailyKwh, periodKwh, energyCharge, taxAmount, total: energyCharge + taxAmount, tax };
  }, [values]);

  const reset = () => {
    setCurrency("BDT");
    setValues({ watts: "", quantity: "", hours: "", days: "", tariff: "", tax: "" });
    setDemoLoaded(false);
  };
  const loadDemo = () => {
    setCurrency("BDT");
    setValues({ watts: "60", quantity: "2", hours: "5", days: "30", tariff: "8.5", tax: "" });
    setDemoLoaded(true);
  };
  const ready = result && !result.error;

  return (
    <StudioPage title="Electricity Calculator" category="Calculator" href={LINKS.electricity}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StudioStat label="Billing-period usage" value={ready ? `${formatNumber(result.periodKwh)} kWh` : "—"} detail="Energy consumed by all appliances" icon={Zap} />
        <StudioStat label="Energy charge" value={ready ? formatMoney(result.energyCharge, currency) : "—"} detail="Usage × entered tariff" icon={Banknote} />
        <StudioStat label="Tax / VAT" value={ready ? formatMoney(result.taxAmount, currency) : "—"} detail={ready ? `${formatNumber(result.tax, 1)}% entered` : "Optional"} icon={Activity} />
        <StudioStat label="Estimated total" value={ready ? formatMoney(result.total, currency) : "—"} detail={`${currency} estimate for this period`} icon={Gauge} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <StudioCard className="p-5 sm:p-6">
          <ToolIntro icon={Zap} eyebrow="Appliance energy estimate" title="Set your usage and tariff" description="Enter appliance power, quantity, daily use, billing period and your current per-kWh rate. Bangladesh and BDT are selected first; no tariff is prefilled." />
          <div className="grid gap-4 sm:grid-cols-2">
            <CurrencySelect value={currency} onChange={(value) => { setCurrency(value); setDemoLoaded(false); }} id="electricity-currency" />
            <NumberField id="electricity-tariff" label={`Tariff per kWh (${CURRENCIES.find((item) => item.value === currency)?.symbol ?? currency})`} value={values.tariff} onChange={(value) => setValue("tariff", value)} min="0" step="any" help="Enter the rate for your own meter category and billing slab." />
            <NumberField id="electricity-watts" label="Power per appliance" value={values.watts} onChange={(value) => setValue("watts", value)} min="0" step="any" unit="W" />
            <NumberField id="electricity-quantity" label="Appliance quantity" value={values.quantity} onChange={(value) => setValue("quantity", value)} min="1" step="1" />
            <NumberField id="electricity-hours" label="Hours used per day" value={values.hours} onChange={(value) => setValue("hours", value)} min="0" max="24" step="any" unit="h" />
            <NumberField id="electricity-days" label="Billing period" value={values.days} onChange={(value) => setValue("days", value)} min="1" max="366" step="1" unit="days" />
            <NumberField id="electricity-tax" label="VAT / tax (optional)" value={values.tax} onChange={(value) => setValue("tax", value)} min="0" max="100" step="any" unit="%" help="Leave blank if you do not want to include tax." />
          </div>
          {result?.error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{result.error}</p>}
          <FormActions onReset={reset} onDemo={loadDemo} demoLabel="Load Bangladesh example" />
          {demoLoaded && <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">Illustrative example loaded: two 60 W appliances used five hours a day at ৳8.50/kWh. This is not an official tariff.</p>}
        </StudioCard>

        <div className="space-y-6">
          {ready ? (
            <StudioCard className="p-5 sm:p-6">
              <div className="mb-2 flex items-center gap-2"><Zap className="h-4 w-4 text-purple-500" aria-hidden="true" /><h2 className="text-base font-bold text-slate-900 dark:text-white">Usage and bill breakdown</h2></div>
              <OutputRow label="Average daily usage" value={`${formatNumber(result.dailyKwh)} kWh`} />
              <OutputRow label="Billing-period energy" value={`${formatNumber(result.periodKwh)} kWh`} />
              <OutputRow label="Energy charge" value={formatMoney(result.energyCharge, currency)} />
              <OutputRow label={`VAT / tax (${formatNumber(result.tax, 1)}%)`} value={formatMoney(result.taxAmount, currency)} />
              <OutputRow label="Estimated total" value={formatMoney(result.total, currency)} emphasis />
            </StudioCard>
          ) : (
            result?.error ? <StudioCard className="p-5"><p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{result.error}</p></StudioCard> : <WaitingPanel>Fill in appliance power, quantity, daily hours, billing days and tariff to see the estimated energy use and cost.</WaitingPanel>
          )}

          <FormulaCard icon={Zap} title="Energy and cost method" formula="Energy (kWh) = watts × quantity × hours × days ÷ 1,000">
            <p>The calculator converts watt-hours to kilowatt-hours, then multiplies the result by the rate you enter for each kWh.</p>
            <p>Optional VAT or tax is applied to the calculated energy charge. Fixed fees and other bill adjustments are not included.</p>
            <p>Actual electricity bills can use slab rates and include meter rent, demand charges or other fees. Use the current rate for your consumer category to improve the estimate.</p>
          </FormulaCard>
        </div>
      </div>
    </StudioPage>
  );
}
