"use client";

import { useMemo, useState } from "react";
import { Activity, AlertCircle, ArrowUpRight, Check, Clock3, Download, Gauge, LoaderCircle, RotateCcw, ShieldCheck, Smartphone, Zap } from "lucide-react";
import StudioPage from "./StudioPage";
import { StudioCard, STUDIO_FIELD, STUDIO_LABEL } from "./StudioUI";

const API_URL = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
const CATEGORIES = ["PERFORMANCE", "ACCESSIBILITY", "BEST_PRACTICES", "SEO"];
const CATEGORY_LABELS = { PERFORMANCE: "Performance", ACCESSIBILITY: "Accessibility", BEST_PRACTICES: "Best practices", SEO: "SEO" };
const CATEGORY_IDS = { PERFORMANCE: "performance", ACCESSIBILITY: "accessibility", BEST_PRACTICES: "best-practices", SEO: "seo" };
const FIELD_METRICS = [
  { id: "LARGEST_CONTENTFUL_PAINT_MS", label: "Largest Contentful Paint", unit: "ms", good: 2500 },
  { id: "INTERACTION_TO_NEXT_PAINT", label: "Interaction to Next Paint", unit: "ms", good: 200 },
  { id: "CUMULATIVE_LAYOUT_SHIFT_SCORE", label: "Cumulative Layout Shift", unit: "score", good: 10 },
  { id: "FIRST_CONTENTFUL_PAINT_MS", label: "First Contentful Paint", unit: "ms", good: 1800 },
  { id: "EXPERIMENTAL_TIME_TO_FIRST_BYTE", label: "Time to First Byte", unit: "ms", good: 800 },
];
const LAB_METRICS = [
  ["largest-contentful-paint", "Largest Contentful Paint"],
  ["first-contentful-paint", "First Contentful Paint"],
  ["speed-index", "Speed Index"],
  ["total-blocking-time", "Total Blocking Time"],
  ["cumulative-layout-shift", "Cumulative Layout Shift"],
];
const formatNumber = (value, unit) => {
  if (value == null || !Number.isFinite(Number(value))) return "—";
  const formatted = unit === "score" ? (Number(value) / 100).toFixed(2) : `${Math.round(Number(value)).toLocaleString()} ms`;
  return formatted;
};
const scoreColor = (score) => score >= 0.9 ? "text-emerald-600 dark:text-emerald-400" : score >= 0.5 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400";

function ScoreCard({ name, score }) {
  const value = score == null ? null : Math.round(score * 100);
  const color = value == null ? "text-slate-400" : scoreColor(score);
  return <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300"><span className={`h-2.5 w-2.5 rounded-full ${value == null ? "bg-slate-300" : value >= 90 ? "bg-emerald-500" : value >= 50 ? "bg-amber-500" : "bg-rose-500"}`} />{name}</div><div className={`mt-2 text-3xl font-extrabold tabular-nums ${color}`}>{value == null ? "—" : value}</div><div className="mt-1 text-xs text-slate-500">{value == null ? "No score returned" : value >= 90 ? "Good" : value >= 50 ? "Needs improvement" : "Poor"}</div></div>;
}

function MetricTile({ label, value, detail, good }) {
  const number = Number(value);
  const positive = value != null && Number.isFinite(number) && (label === "Cumulative Layout Shift" ? number <= good : number <= good);
  return <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">{label}</div><div className="mt-1 text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">{detail}</div>{value != null && <div className={`mt-1 text-[11px] font-semibold ${positive ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>{positive ? "Within target" : "Above target"}</div>}</div>;
}

export default function PageSpeedCoreWebVitals() {
  const [url, setUrl] = useState("");
  const [strategy, setStrategy] = useState("mobile");
  const [selected, setSelected] = useState(["PERFORMANCE", "ACCESSIBILITY", "BEST_PRACTICES", "SEO"]);
  const [apiKey, setApiKey] = useState("");
  const [results, setResults] = useState({});
  const [active, setActive] = useState("mobile");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [controller, setController] = useState(null);
  const canRun = useMemo(() => { try { const parsed = new URL(url); return ["http:", "https:"].includes(parsed.protocol); } catch { return false; } }, [url]);
  const toggleCategory = (category) => setSelected((old) => old.includes(category) ? old.filter((value) => value !== category) : [...old, category]);
  const runOne = async (device, signal) => {
    const endpoint = new URL(API_URL);
    endpoint.searchParams.set("url", url.trim());
    endpoint.searchParams.set("strategy", device.toUpperCase());
    selected.forEach((category) => endpoint.searchParams.append("category", category));
    if (apiKey.trim()) endpoint.searchParams.set("key", apiKey.trim());
    const response = await fetch(endpoint, { signal });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = json?.error?.message || `Google PageSpeed returned HTTP ${response.status}.`;
      if (response.status === 429 || response.status === 403) throw new Error(`${message} Check the API quota or add your own Google API key.`);
      throw new Error(message);
    }
    return json;
  };
  const analyze = async (event) => {
    event.preventDefault();
    if (!canRun || selected.length === 0 || loading) return;
    const current = new AbortController(); setController(current); setLoading(true); setError(""); setStatus(""); setResults({});
    const devices = strategy === "both" ? ["mobile", "desktop"] : [strategy];
    setActive(devices[0]);
    try {
      const entries = await Promise.all(devices.map(async (device) => [device, await runOne(device, current.signal)]));
      setResults(Object.fromEntries(entries));
      setStatus(`Analysis complete for ${devices.join(" and ")}.`);
    } catch (failure) {
      if (failure.name !== "AbortError") setError(failure.message || "Unable to complete the analysis. Please try again.");
    } finally { setLoading(false); setController(null); }
  };
  const activeResult = results[active];
  const lighthouse = activeResult?.lighthouseResult;
  const categoryScores = lighthouse?.categories || {};
  const categories = Object.fromEntries(CATEGORIES.map((category) => [category, categoryScores[CATEGORY_IDS[category]]]));
  const audits = lighthouse?.audits || {};
  const fieldData = activeResult?.loadingExperience?.metrics;
  const originData = activeResult?.originLoadingExperience?.metrics;
  const downloadReport = () => {
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: "application/json" });
    const blobUrl = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = blobUrl; anchor.download = "pagespeed-report.json"; anchor.click(); URL.revokeObjectURL(blobUrl);
  };
  const psiLink = canRun ? `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(url.trim())}` : "https://pagespeed.web.dev/";

  return <StudioPage title="PageSpeed & Core Web Vitals Analyzer" description="Run Google Lighthouse against a public page, compare mobile and desktop lab audits, and inspect field metrics when Google returns eligible real-user data. The report stays in this browser session." category="Developer" href="/tools/pagespeed-core-web-vitals" icon={Gauge} badge="Performance Lab">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Analysis mode", strategy === "both" ? "Mobile + desktop" : strategy], ["Audit categories", `${selected.length} selected`], ["Report scope", "Public URL"], ["Data handling", "Session only"]].map(([label, value]) => <StudioCard key={label} className="p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 truncate text-xl font-extrabold capitalize text-slate-900 dark:text-white">{value}</p></StudioCard>)}</div>
    <div className="grid gap-5 xl:grid-cols-[minmax(320px,.8fr)_minmax(0,1.2fr)]">
      <StudioCard className="p-5 sm:p-6"><div className="flex items-start gap-3"><span className="rounded-xl bg-purple-100 p-2.5 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Zap className="h-5 w-5" /></span><div><h2 className="font-bold text-slate-900 dark:text-white">Configure an audit</h2><p className="mt-1 text-sm text-slate-500">Analyze a page that is publicly reachable over HTTP or HTTPS.</p></div></div><form className="mt-5 space-y-5" onSubmit={analyze}><div><label htmlFor="psi-url" className={STUDIO_LABEL}>Page URL</label><input id="psi-url" className={STUDIO_FIELD} type="url" required value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com" autoComplete="url" /></div><fieldset><legend className={STUDIO_LABEL}>Device strategy</legend><div className="grid grid-cols-3 gap-2">{[["mobile", "Mobile"], ["desktop", "Desktop"], ["both", "Both"]].map(([value, label]) => <button type="button" key={value} onClick={() => setStrategy(value)} className={`rounded-xl border px-3 py-2.5 text-sm font-semibold ${strategy === value ? "border-purple-400 bg-purple-50 text-purple-800 dark:border-purple-700 dark:bg-purple-950/40 dark:text-purple-200" : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"}`}>{value === "mobile" ? <Smartphone className="mr-1 inline h-4 w-4" /> : null}{label}</button>)}</div></fieldset><fieldset><legend className={STUDIO_LABEL}>Audit categories</legend><div className="grid grid-cols-2 gap-2">{CATEGORIES.map((category) => <label key={category} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"><input type="checkbox" checked={selected.includes(category)} onChange={() => toggleCategory(category)} className="accent-purple-700" />{CATEGORY_LABELS[category]}</label>)}</div></fieldset><details className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><summary className="cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-300">Advanced · Google API key</summary><p className="my-3 text-xs leading-5 text-slate-500">Optional. Sent directly to Google with your request and kept only in this page’s memory. A key may help with quota; configure API restrictions in Google Cloud.</p><label htmlFor="psi-key" className={STUDIO_LABEL}>API key</label><input id="psi-key" type="password" className={STUDIO_FIELD} value={apiKey} onChange={(event) => setApiKey(event.target.value)} autoComplete="off" placeholder="Optional key" /></details><div className="flex flex-wrap gap-2"><button disabled={!canRun || selected.length === 0 || loading} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50">{loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Activity className="h-4 w-4" />}{loading ? "Analyzing…" : "Analyze page"}</button>{loading && <button type="button" onClick={() => controller?.abort()} className="rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">Cancel</button>}{Object.keys(results).length > 0 && <button type="button" onClick={() => { setResults({}); setStatus(""); }} className="rounded-xl border border-slate-200 px-3 text-slate-500 dark:border-slate-700"><RotateCcw className="h-4 w-4" /></button>}</div>{error && <div role="alert" className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm leading-5 text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}{status && <p role="status" className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{status}</p>}<p className="text-xs leading-5 text-slate-500">Your URL is sent to Google PageSpeed Insights for analysis. Avoid entering private or authenticated URLs. Results and the optional key are not saved by this page.</p></form></StudioCard>
      <div className="space-y-5">{!activeResult ? <StudioCard className="flex min-h-[430px] flex-col items-center justify-center p-8 text-center"><span className="rounded-2xl bg-purple-100 p-4 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Gauge className="h-8 w-8" /></span><h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Your performance report appears here</h2><p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">Choose a device and audit scope, then run Lighthouse. Mobile and desktop use separate lab runs, so scores can differ.</p></StudioCard> : <>
        <StudioCard className="p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-slate-900 dark:text-white">Lighthouse scores</h2><p className="mt-1 truncate text-xs text-slate-500">{lighthouse?.finalDisplayedUrl || url}</p></div><div className="flex gap-2">{Object.keys(results).map((device) => <button key={device} onClick={() => setActive(device)} className={`rounded-lg px-3 py-2 text-xs font-bold capitalize ${active === device ? "bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-200" : "bg-slate-100 text-slate-500 dark:bg-slate-800"}`}>{device}</button>)}<button aria-label="Download JSON report" onClick={downloadReport} className="rounded-lg border border-slate-200 px-3 py-2 text-slate-500 dark:border-slate-700"><Download className="h-4 w-4" /></button></div></div><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{CATEGORIES.map((category) => <ScoreCard key={category} name={CATEGORY_LABELS[category]} score={categories[category]?.score} />)}</div><a href={psiLink} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:underline dark:text-purple-300">Open in Google PageSpeed Insights <ArrowUpRight className="h-3.5 w-3.5" /></a></StudioCard>
        <StudioCard className="p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold text-slate-900 dark:text-white">Core Web Vitals · field data</h2><p className="mt-1 text-xs text-slate-500">Real-user measurements from Chrome UX Report, when available</p></div><ShieldCheck className="h-5 w-5 text-emerald-600" /></div>{fieldData || originData ? <><p className="mt-3 text-xs leading-5 text-slate-500">{fieldData ? "Page-level field metrics" : "Page field data unavailable; showing origin-level metrics"}. Values use the 75th percentile.</p><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{FIELD_METRICS.map((metric) => { const metricData = (fieldData || originData)?.[metric.id]; const value = metricData?.percentile; return <MetricTile key={metric.id} label={metric.label} value={value} detail={value == null ? "Not available" : formatNumber(value, metric.unit)} good={metric.good} />; })}</div></> : <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-200">Google did not include CrUX field metrics for this run. This can happen when a page or origin has insufficient public Chrome traffic, or when field data is not exposed by the API. Lighthouse lab audits below are still available.</div>}</StudioCard>
        <StudioCard className="p-5"><div className="flex items-center gap-2"><Clock3 className="h-5 w-5 text-purple-500" /><div><h2 className="font-bold text-slate-900 dark:text-white">Lighthouse lab metrics</h2><p className="mt-1 text-xs text-slate-500">Controlled single-run diagnostics; not real-user field measurements.</p></div></div><div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{LAB_METRICS.map(([id, label]) => { const value = audits[id]?.numericValue; const unit = id === "cumulative-layout-shift" ? "score" : "ms"; return <MetricTile key={id} label={label} value={value} detail={audits[id]?.displayValue || formatNumber(value, unit)} good={id === "largest-contentful-paint" ? 2500 : id === "first-contentful-paint" ? 1800 : id === "cumulative-layout-shift" ? 0.1 : id === "total-blocking-time" ? 200 : 3400} />; })}</div></StudioCard>
        <StudioCard className="p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="font-bold text-slate-900 dark:text-white">Actionable opportunities</h2><p className="mt-1 text-xs text-slate-500">High impact audits with an available score estimate</p></div><Check className="h-5 w-5 text-emerald-600" /></div><div className="mt-3 space-y-2">{Object.values(categories).filter(Boolean).flatMap((category) => category.auditRefs || []).map((ref) => ({ ...ref, audit: audits[ref.id] })).filter((ref) => ref.audit && ref.audit.score != null && ref.audit.score < 0.9 && (ref.weight > 0 || ref.audit.details?.type === "opportunity")).sort((a, b) => (b.weight || 0) - (a.weight || 0)).slice(0, 8).map((ref) => <details key={ref.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-slate-700 dark:text-slate-300"><span>{ref.audit.title}</span><span className="shrink-0 text-xs font-bold text-amber-600 dark:text-amber-400">{ref.audit.displayValue || `${Math.round((1 - ref.audit.score) * 100)}%`}</span></summary><p className="mt-2 text-xs leading-5 text-slate-500">{ref.audit.description}</p></details>)}{!Object.values(categories).filter(Boolean).some((category) => (category.auditRefs || []).some((ref) => audits[ref.id]?.score != null && audits[ref.id]?.score < 0.9)) && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-200">No scored opportunities surfaced in the selected categories.</p>}</div></StudioCard>
      </>}</div>
    </div>
    <StudioCard className="p-4"><p className="text-xs leading-5 text-slate-500">PageSpeed Insights is a Google service. Lighthouse values are lab data; CrUX values, when present, summarize field performance for eligible public traffic. Google documents possible changes to field-data availability in this API, so the analyzer labels unavailable field metrics instead of inferring them. <a href="https://developers.google.com/speed/docs/insights/v5/get-started" rel="noreferrer" target="_blank" className="font-semibold text-purple-700 hover:underline dark:text-purple-300">Google API guide</a>.</p></StudioCard>
  </StudioPage>;
}
