"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  Clipboard,
  Download,
  ExternalLink,
  Github,
  LoaderCircle,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import ToolPageShell from "@/app/(main)/tools-compo/ToolPageShell";

const CONTRIBUTION_COLORS = ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"];
const OPTION_KEY = "toolstrek.github-worth.display-options.v1";
const DEFAULT_OPTIONS = {
  currency: "USD",
  theme: "light",
  numberStyle: "full",
  showAvatar: true,
  showStats: true,
  showGraph: true,
};
const THEMES = {
  light: { background: "#f8fafc", panel: "#ffffff", text: "#0f172a", muted: "#64748b", accent: "#5b21b6", border: "#e2e8f0" },
  dark: { background: "#0f172a", panel: "#111827", text: "#f8fafc", muted: "#94a3b8", accent: "#c4b5fd", border: "#334155" },
  violet: { background: "#f5f3ff", panel: "#ffffff", text: "#2e1065", muted: "#6b7280", accent: "#6d28d9", border: "#ddd6fe" },
};

const numberFormat = new Intl.NumberFormat("en-US");
let optionsSnapshot = DEFAULT_OPTIONS;
let optionsRaw;

function normalizeOptions(value) {
  if (!value || typeof value !== "object") return DEFAULT_OPTIONS;
  return {
    currency: /^[A-Z]{3}$/.test(value.currency) ? value.currency : "USD",
    theme: Object.hasOwn(THEMES, value.theme) ? value.theme : "light",
    numberStyle: value.numberStyle === "compact" ? "compact" : "full",
    showAvatar: typeof value.showAvatar === "boolean" ? value.showAvatar : true,
    showStats: typeof value.showStats === "boolean" ? value.showStats : true,
    showGraph: typeof value.showGraph === "boolean" ? value.showGraph : true,
  };
}

function getOptionsSnapshot() {
  if (typeof window === "undefined") return DEFAULT_OPTIONS;
  try {
    const raw = window.localStorage.getItem(OPTION_KEY);
    if (raw === optionsRaw) return optionsSnapshot;
    optionsRaw = raw;
    optionsSnapshot = normalizeOptions(JSON.parse(raw || "null"));
  } catch {
    // Continue with the last in-memory value if local storage is blocked.
  }
  return optionsSnapshot;
}

function subscribeOptions(onChange) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onChange);
  window.addEventListener("github-worth-options-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("github-worth-options-change", onChange);
  };
}

function saveOptions(value) {
  optionsSnapshot = normalizeOptions(value);
  try {
    optionsRaw = JSON.stringify(optionsSnapshot);
    window.localStorage.setItem(OPTION_KEY, optionsRaw);
  } catch {
    optionsRaw = undefined;
  }
  window.dispatchEvent(new Event("github-worth-options-change"));
}

function formatMoney(value, currency = "USD", style = "full") {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      ...(style === "compact" ? { notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 } : {}),
    }).format(value);
  } catch {
    return `${currency} ${new Intl.NumberFormat("en-US", style === "compact" ? { notation: "compact", maximumFractionDigits: 1 } : {}).format(value)}`;
  }
}

function buildContributionWeeks(days = []) {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const today = new Date();
  const todayKey = today.toISOString().slice(0, 10);
  const currentSunday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - today.getUTCDay()));
  const firstDate = new Date(currentSunday);
  firstDate.setUTCDate(firstDate.getUTCDate() - 52 * 7);
  const weeks = Array.from({ length: 53 }, (_, weekIndex) =>
    Array.from({ length: 7 }, (_, dayIndex) => {
      const date = new Date(firstDate);
      date.setUTCDate(date.getUTCDate() + weekIndex * 7 + dayIndex);
      const key = date.toISOString().slice(0, 10);
      const future = key > todayKey;
      const contribution = future ? null : byDate.get(key);
      return { date: key, count: contribution?.count ?? 0, level: contribution?.level ?? 0, future };
    }),
  );
  const pastDays = weeks.flat().filter((day) => !day.future);
  return {
    weeks,
    total: pastDays.reduce((sum, day) => sum + day.count, 0),
    activeDays: pastDays.filter((day) => day.count > 0).length,
  };
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function loadAvatar(avatarUrl) {
  if (!avatarUrl) return Promise.resolve(null);
  return new Promise((resolve) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = `/_next/image?url=${encodeURIComponent(avatarUrl)}&w=128&q=75`;
  });
}

async function exportWorthCard(profile, graph, options, convertedWorth, rate, rateDate) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = options.showGraph ? 900 : options.showStats ? 590 : 480;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create the image.");
  const theme = THEMES[options.theme] ?? THEMES.light;

  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = theme.accent;
  ctx.font = "700 19px Inter, Arial, sans-serif";
  ctx.fillText("TOOLSTREK  /  GITHUB WORTH", 72, 58);
  ctx.fillStyle = theme.muted;
  ctx.font = "500 16px Inter, Arial, sans-serif";
  ctx.fillText("A playful estimate based on public profile activity", 72, 84);

  drawRoundedRect(ctx, 70, 108, 1060, 236, 24);
  ctx.fillStyle = theme.panel;
  ctx.fill();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (options.showAvatar) {
    const avatar = await loadAvatar(profile.avatarUrl);
    ctx.save();
    ctx.beginPath();
    ctx.arc(126, 190, 44, 0, Math.PI * 2);
    ctx.clip();
    if (avatar) {
      ctx.drawImage(avatar, 82, 146, 88, 88);
    } else {
      ctx.fillStyle = "#ede9fe";
      ctx.fillRect(82, 146, 88, 88);
      ctx.fillStyle = "#6d28d9";
      ctx.font = "700 38px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(profile.login.slice(0, 1).toUpperCase(), 126, 203);
      ctx.textAlign = "left";
    }
    ctx.restore();
  }

  ctx.fillStyle = theme.text;
  ctx.font = "750 34px Inter, Arial, sans-serif";
  ctx.fillText(`@${profile.login}`, 196, 174, 475);
  ctx.fillStyle = theme.muted;
  ctx.font = "500 18px Inter, Arial, sans-serif";
  ctx.fillText(profile.name || "GitHub member", 196, 204, 470);
  ctx.font = "600 14px Inter, Arial, sans-serif";
  ctx.fillText(`ESTIMATED WORTH · ${options.currency} · FOR FUN`, 196, 238);
  ctx.fillStyle = theme.accent;
  ctx.font = "800 46px Inter, Arial, sans-serif";
  ctx.fillText(formatMoney(convertedWorth, options.currency, options.numberStyle), 196, 294, 480);
  ctx.fillStyle = theme.muted;
  ctx.font = "500 13px Inter, Arial, sans-serif";
  ctx.fillText(options.currency === "USD" ? "USD base estimate" : `1 USD = ${new Intl.NumberFormat("en-US", { maximumSignificantDigits: 7 }).format(rate)} ${options.currency} · ${rateDate || "latest available"}`, 196, 320, 650);

  ctx.textAlign = "right";
  ctx.fillStyle = theme.muted;
  ctx.font = "600 14px Inter, Arial, sans-serif";
  ctx.fillText("PUBLIC PROFILE", 1090, 153);
  ctx.fillStyle = theme.text;
  ctx.font = "500 16px Inter, Arial, sans-serif";
  ctx.fillText(profile.createdAt ? `Member since ${new Date(profile.createdAt).getFullYear()}` : "GitHub member", 1090, 182);
  ctx.textAlign = "left";

  if (options.showStats) {
    [
      [numberFormat.format(profile.totalStars), "Repository stars"],
      [numberFormat.format(profile.followers), "Followers"],
      [numberFormat.format(profile.contributions), "All-time contributions"],
    ].forEach(([value, label], index) => {
      const x = 70 + index * 360;
      drawRoundedRect(ctx, x, 366, 340, 100, 18);
      ctx.fillStyle = theme.panel;
      ctx.fill();
      ctx.strokeStyle = theme.border;
      ctx.stroke();
      ctx.fillStyle = theme.text;
      ctx.font = "750 28px Inter, Arial, sans-serif";
      ctx.fillText(value, x + 22, 410, 296);
      ctx.fillStyle = theme.muted;
      ctx.font = "500 15px Inter, Arial, sans-serif";
      ctx.fillText(label, x + 22, 440, 296);
    });
  }

  if (options.showGraph) {
    const cardY = options.showStats ? 490 : 366;
    drawRoundedRect(ctx, 70, cardY, 1060, 330, 20);
    ctx.fillStyle = theme.panel;
    ctx.fill();
    ctx.strokeStyle = theme.border;
    ctx.stroke();
    ctx.fillStyle = theme.text;
    ctx.font = "700 23px Inter, Arial, sans-serif";
    ctx.fillText("Contribution graph", 96, cardY + 42);
    ctx.fillStyle = theme.muted;
    ctx.font = "500 15px Inter, Arial, sans-serif";
    ctx.fillText("Last 12 months", 96, cardY + 68);
    ctx.textAlign = "right";
    ctx.fillText(`${numberFormat.format(graph.total)} contributions · ${numberFormat.format(graph.activeDays)} active days`, 1102, cardY + 55);
    ctx.textAlign = "left";

    const cellSize = 13;
    const cellGap = 5;
    const graphWidth = 53 * cellSize + 52 * cellGap;
    const graphX = Math.round((canvas.width - graphWidth) / 2);
    const graphY = cardY + 115;
    ["", "Mon", "", "Wed", "", "Fri", ""].forEach((label, row) => {
      if (label) {
        ctx.fillStyle = theme.muted;
        ctx.font = "500 11px Inter, Arial, sans-serif";
        ctx.fillText(label, 94, graphY + row * (cellSize + cellGap) + 11);
      }
    });
    graph.weeks.forEach((week, weekIndex) => week.forEach((day, dayIndex) => {
      drawRoundedRect(ctx, graphX + weekIndex * (cellSize + cellGap), graphY + dayIndex * (cellSize + cellGap), cellSize, cellSize, 3);
      ctx.fillStyle = CONTRIBUTION_COLORS[day.future ? 0 : day.level] ?? CONTRIBUTION_COLORS[0];
      ctx.fill();
    }));
    const monthLabels = new Map();
    graph.weeks.forEach((week, weekIndex) => {
      const monthDay = week.find((day) => day.date.endsWith("-01"));
      if (monthDay) monthLabels.set(weekIndex, new Date(`${monthDay.date}T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" }));
    });
    ctx.fillStyle = theme.muted;
    ctx.font = "500 11px Inter, Arial, sans-serif";
    monthLabels.forEach((label, weekIndex) => ctx.fillText(label, graphX + weekIndex * (cellSize + cellGap), graphY - 14));
    ctx.font = "500 13px Inter, Arial, sans-serif";
    ctx.fillText("Less", 802, cardY + 283);
    CONTRIBUTION_COLORS.forEach((color, index) => {
      drawRoundedRect(ctx, 838 + index * 21, cardY + 272, 14, 14, 3);
      ctx.fillStyle = color;
      ctx.fill();
    });
    ctx.fillStyle = theme.muted;
    ctx.fillText("More", 953, cardY + 283);
  }

  ctx.fillStyle = theme.muted;
  ctx.font = "500 13px Inter, Arial, sans-serif";
  ctx.fillText("Entertainment-only estimate · Not a financial valuation", 72, canvas.height - 40);
  ctx.textAlign = "right";
  ctx.fillText(`github.com/${profile.login}`, 1128, canvas.height - 40);
  ctx.textAlign = "left";

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error("Your browser could not create the image."));
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `github-worth-${profile.login}.png`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve();
    }, "image/png");
  });
}

function Metric({ icon: Icon, label, value, detail }) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/70 sm:p-5">
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Icon className="h-4 w-4 text-violet-600 dark:text-violet-300" aria-hidden="true" />{label}
      </div>
      <p className="mt-3 break-words text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">{value}</p>
      <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{detail}</p>
    </div>
  );
}

export default function GitHubWorth() {
  const options = useSyncExternalStore(subscribeOptions, getOptionsSnapshot, () => DEFAULT_OPTIONS);
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ratesData, setRatesData] = useState(null);
  const [ratesError, setRatesError] = useState("");
  const [ratesLoading, setRatesLoading] = useState(true);
  const graph = useMemo(() => buildContributionWeeks(profile?.contributionDays), [profile?.contributionDays]);
  const rate = options.currency === "USD" ? 1 : ratesData?.rates?.[options.currency] ?? null;
  const convertedWorth = profile ? (rate == null ? null : profile.estimatedWorth * rate) : 0;
  const amountLabel = convertedWorth == null ? "Loading rate…" : formatMoney(convertedWorth, options.currency, options.numberStyle);
  const currencyOptions = ratesData?.currencies ?? [
    { code: "USD", name: "United States Dollar", symbol: "$" },
    { code: "BDT", name: "Bangladeshi Taka", symbol: "৳" },
  ];
  const rateDate = ratesData?.rateDates?.[options.currency] ?? null;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/github-worth/rates", { headers: { Accept: "application/json" }, signal: controller.signal })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Could not load exchange rates.");
        const saved = getOptionsSnapshot();
        if (!Object.hasOwn(data.rates ?? {}, saved.currency)) saveOptions({ ...saved, currency: "USD" });
        setRatesData(data);
        setRatesError("");
      })
      .catch((loadError) => {
        if (loadError?.name !== "AbortError") {
          setRatesError(loadError.message || "Exchange rates could not be loaded.");
          saveOptions({ ...getOptionsSnapshot(), currency: "USD" });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setRatesLoading(false);
      });
    return () => controller.abort();
  }, []);

  function updateOption(key, value) {
    saveOptions({ ...options, [key]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const cleanUsername = username.trim()
      .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
      .replace(/^github\.com\//i, "")
      .replace(/^@/, "")
      .replace(/\/+$/, "");
    setUsername(cleanUsername);
    setError("");
    setProfile(null);
    setActionMessage("");
    setCopied(false);
    if (!cleanUsername) {
      setError("Enter a GitHub username to get started.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(`/api/github-worth?username=${encodeURIComponent(cleanUsername)}`, { headers: { Accept: "application/json" } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "We could not load that GitHub profile.");
      setProfile(data);
    } catch (lookupError) {
      setError(lookupError.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function copyResult() {
    if (!profile || convertedWorth == null) return;
    const rateNote = options.currency === "USD"
      ? "USD base estimate"
      : `converted from USD at 1 USD = ${new Intl.NumberFormat("en-US", { maximumSignificantDigits: 7 }).format(rate)} ${options.currency}${rateDate ? ` as of ${rateDate}` : ""}`;
    const summary = `@${profile.login}'s estimated GitHub worth: ${amountLabel} (${rateNote}). ${numberFormat.format(profile.totalStars)} repository stars, ${numberFormat.format(profile.followers)} followers, and ${numberFormat.format(profile.contributions)} all-time contributions. Entertainment-only estimate, not a financial valuation.`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setActionMessage("Copied result to clipboard.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setActionMessage("Clipboard access is unavailable in this browser.");
    }
  }

  async function saveImage() {
    if (!profile || convertedWorth == null) return;
    try {
      setActionMessage("");
      await exportWorthCard(profile, graph, options, convertedWorth, rate, rateDate);
    } catch (exportError) {
      setActionMessage(exportError.message || "Could not create the image.");
    }
  }

  return (
    <ToolPageShell widthClassName="max-w-7xl">
      <main className="space-y-6 pb-10 text-slate-800 dark:text-slate-100">
        <section className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)] lg:items-stretch">
          <div className="flex flex-col justify-center rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-6 dark:border-violet-900/60 dark:from-violet-950/40 dark:via-slate-900 dark:to-indigo-950/40 sm:p-8">
            <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-bold text-violet-800 dark:border-violet-800 dark:bg-slate-900/70 dark:text-violet-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> A little developer fun
            </div>
            <h2 className="max-w-xl text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">What might your GitHub profile be worth?</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">Turn public profile stats into a playful estimate. Pick a currency, then enter any GitHub username.</p>
            <form onSubmit={handleSubmit} className="mt-6 space-y-3" noValidate>
              <label htmlFor="github-username" className="block text-sm font-bold text-slate-800 dark:text-slate-100">GitHub username</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="flex min-w-0 flex-1 items-center rounded-xl border border-slate-300 bg-white shadow-sm focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-500/10 dark:border-slate-700 dark:bg-slate-950">
                  <span className="hidden shrink-0 border-r border-slate-200 px-3 text-xs font-semibold text-slate-400 dark:border-slate-800 sm:block">github.com/</span>
                  <span className="px-3 text-slate-400 sm:hidden" aria-hidden="true">@</span>
                  <input id="github-username" name="username" type="text" autoComplete="off" autoCapitalize="none" spellCheck="false" maxLength={200} value={username} onChange={(event) => setUsername(event.target.value)} placeholder="octocat" aria-describedby={error ? "github-worth-error" : "github-worth-hint"} aria-invalid={Boolean(error)} className="min-w-0 flex-1 rounded-r-xl bg-transparent px-3 py-3 text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 dark:text-white" />
                </div>
                <button type="submit" disabled={isLoading} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-wait disabled:opacity-70 dark:bg-violet-600 dark:hover:bg-violet-500">
                  {isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Github className="h-4 w-4" aria-hidden="true" />}
                  {isLoading ? "Calculating…" : "Generate worth"}
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                <div className="min-w-0">
                  <label htmlFor="github-worth-currency" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">Display currency</label>
                  <select id="github-worth-currency" value={options.currency} onChange={(event) => updateOption("currency", event.target.value)} disabled={ratesLoading || !ratesData} className="min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 disabled:cursor-wait disabled:opacity-70 dark:border-slate-700 dark:bg-slate-950 dark:text-white">
                    {currencyOptions.map((currency) => <option key={currency.code} value={currency.code}>{currency.code} · {currency.name}{currency.symbol ? ` (${currency.symbol})` : ""}</option>)}
                  </select>
                </div>
                <p className="pb-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  {ratesLoading ? "Loading latest reference rates…" : ratesData ? <><a href={ratesData.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-2 hover:text-violet-700">Rates by {ratesData.source}</a> · latest available</> : ratesError ? "USD estimate is available; conversion is offline." : "USD estimate is ready."}
                </p>
              </div>
              {error ? <p id="github-worth-error" role="alert" className="text-sm font-medium text-rose-600 dark:text-rose-300">{error}</p> : <p id="github-worth-hint" className="text-xs leading-5 text-slate-500 dark:text-slate-400">Public profile data only. Try a username or paste a github.com profile link.</p>}
            </form>
          </div>

          <aside className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-violet-100 p-2.5 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300"><Star className="h-5 w-5" aria-hidden="true" /></div>
              <div><h3 className="font-bold text-slate-900 dark:text-white">How the estimate works</h3><p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">The reference formula uses followers, repository stars, and all-time contributions.</p></div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-2 text-xs sm:text-sm">
              {[["Follower", "$0.45 each"], ["Repository star", "$0.75 each"], ["Contribution", "$0.25 each"]].map(([label, amount]) => <div key={label} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"><dt className="text-slate-500 dark:text-slate-400">{label}</dt><dd className="mt-1 font-bold text-slate-800 dark:text-slate-100">{amount}</dd></div>)}
            </dl>
            <p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">Currency selection converts the USD estimate at the latest available reference rate. This is for entertainment only, not a financial valuation.</p>
          </aside>
        </section>

        {isLoading && <div role="status" className="flex items-center justify-center gap-3 rounded-2xl border border-violet-200 bg-violet-50/70 px-5 py-8 text-sm font-semibold text-violet-800 dark:border-violet-900/60 dark:bg-violet-950/20 dark:text-violet-200"><LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />Looking up public GitHub stats…</div>}

        {profile && !isLoading && <section aria-live="polite" className="space-y-4">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="bg-gradient-to-r from-violet-700 via-violet-600 to-indigo-600 px-5 py-5 text-white sm:px-7 sm:py-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  {profile.avatarUrl ? <Image src={profile.avatarUrl} alt={`${profile.login}'s GitHub avatar`} width={56} height={56} loading="lazy" decoding="async" className="h-14 w-14 shrink-0 rounded-2xl border border-white/25 object-cover" /> : <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-xl font-extrabold uppercase" aria-hidden="true">{profile.login.slice(0, 1)}</div>}
                  <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-100">Estimated profile worth</p><h3 className="mt-1 truncate text-xl font-extrabold sm:text-2xl">@{profile.login}</h3><p className="mt-1 text-sm text-violet-100">{profile.name || "GitHub member"}{profile.createdAt ? ` · joined ${new Date(profile.createdAt).getFullYear()}` : ""}</p></div>
                </div>
                <div className="min-w-0 sm:text-right">
                  <p data-testid="converted-worth" data-usd-worth={profile.estimatedWorth} data-exchange-rate={rate ?? ""} data-converted-worth={convertedWorth ?? ""} className="break-words text-3xl font-black tracking-tight tabular-nums sm:text-4xl xl:text-5xl">{amountLabel}</p>
                  <p className="mt-1 text-xs font-semibold text-violet-100">{options.currency === "USD" ? "USD base estimate · for fun" : rate == null ? "Loading currency rate…" : `1 USD = ${new Intl.NumberFormat("en-US", { maximumSignificantDigits: 7 }).format(rate)} ${options.currency}${rateDate ? ` · rate as of ${rateDate}` : ""}`}</p>
                </div>
              </div>
              {profile.bio && <p className="mt-5 max-w-3xl text-sm leading-6 text-violet-50">{profile.bio}</p>}
            </div>

            <details className="mx-4 mt-4 rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/50 sm:mx-5">
              <summary className="cursor-pointer list-none px-4 py-3 text-sm font-bold text-slate-800 focus-visible:outline-2 focus-visible:outline-violet-600 dark:text-slate-100">Customize result card <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">Theme, number format, export contents</span></summary>
              <div className="grid gap-3 border-t border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-3">
                <label className="min-w-0 text-xs font-bold text-slate-700 dark:text-slate-200">PNG theme<select value={options.theme} onChange={(event) => updateOption("theme", event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium dark:border-slate-700 dark:bg-slate-900 dark:text-white"><option value="light">Light</option><option value="dark">Dark</option><option value="violet">Violet</option></select></label>
                <label className="min-w-0 text-xs font-bold text-slate-700 dark:text-slate-200">Estimate number format<select value={options.numberStyle} onChange={(event) => updateOption("numberStyle", event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium dark:border-slate-700 dark:bg-slate-900 dark:text-white"><option value="full">Full value</option><option value="compact">Compact (K, M, B)</option></select></label>
                {[["showAvatar", "Profile image", "Include the GitHub avatar in the PNG"], ["showStats", "Profile statistics", "Include stars, followers, and contributions"], ["showGraph", "Contribution graph", "Include the 12-month heatmap in the PNG"]].map(([key, title, detail]) => <label key={key} className="flex min-w-0 cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900"><span className="min-w-0"><span className="block text-xs font-bold text-slate-800 dark:text-slate-100">{title}</span><span className="mt-0.5 block text-[11px] leading-4 text-slate-500 dark:text-slate-400">{detail}</span></span><input type="checkbox" checked={options[key]} onChange={(event) => updateOption(key, event.target.checked)} className="h-4 w-4 shrink-0 accent-violet-700" /></label>)}
                <div className="flex items-center justify-between gap-3 sm:col-span-2 lg:col-span-3"><p className="text-[11px] leading-4 text-slate-500 dark:text-slate-400">Your currency and card settings are saved on this device.</p><button type="button" onClick={() => saveOptions(DEFAULT_OPTIONS)} className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:border-violet-400 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 dark:border-slate-700 dark:text-slate-200 dark:hover:text-violet-200">Reset options</button></div>
              </div>
            </details>

            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-4">
              <Metric icon={Star} label="Repository stars" value={numberFormat.format(profile.totalStars)} detail={`Across ${numberFormat.format(profile.repositoriesScanned)} public repositories scanned`} />
              <Metric icon={Users} label="Followers" value={numberFormat.format(profile.followers)} detail={`${numberFormat.format(profile.following)} accounts followed`} />
              <Metric icon={Sparkles} label="All-time contributions" value={numberFormat.format(profile.contributions)} detail="From the public contribution graph" />
              <Metric icon={Github} label="Public repositories" value={numberFormat.format(profile.publicRepos)} detail="Listed on the public profile" />
            </div>

            <section className="mx-4 mb-4 min-w-0 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/60 sm:mx-5 sm:p-5" aria-labelledby="github-contribution-title">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1"><div><h4 id="github-contribution-title" className="text-base font-bold text-slate-900 dark:text-white">Contribution graph</h4><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Last 12 months</p></div><p className="text-xs font-medium text-slate-600 dark:text-slate-300"><b>{numberFormat.format(graph.total)}</b> contributions <span className="px-1.5 text-slate-300" aria-hidden="true">·</span><b>{numberFormat.format(graph.activeDays)}</b> active days</p></div>
              <div role="img" aria-label={`GitHub contribution graph for the last 12 months: ${numberFormat.format(graph.total)} contributions across ${numberFormat.format(graph.activeDays)} active days.`} className="w-full min-w-0 overflow-hidden"><div className="grid grid-flow-col grid-cols-[repeat(53,minmax(0,1fr))] grid-rows-7 gap-[3px] sm:gap-1">{graph.weeks.flatMap((week, weekIndex) => week.map((day, dayIndex) => <span key={`${weekIndex}-${dayIndex}`} aria-hidden="true" title={day.future ? "" : `${day.count} contributions on ${day.date}`} className="aspect-square min-w-0 rounded-[2px]" style={{ backgroundColor: CONTRIBUTION_COLORS[day.future ? 0 : day.level] ?? CONTRIBUTION_COLORS[0] }} />))}</div></div>
              <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-slate-500 dark:text-slate-400" aria-hidden="true"><span>Less</span>{CONTRIBUTION_COLORS.map((color) => <span key={color} className="h-3 w-3 rounded-[2px]" style={{ backgroundColor: color }} />)}<span>More</span></div>
            </section>

            {profile.repositoryLimitReached && <p className="mx-4 mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200 sm:mx-5">This profile has more than 100 public repositories. The estimate includes stars from the first {numberFormat.format(profile.repositoriesScanned)} repositories returned.</p>}
            <div className="flex flex-col gap-3 border-t border-slate-100 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="max-w-xl text-xs leading-5 text-slate-500 dark:text-slate-400">Estimated in USD, then converted for display. Stats can change over time.</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={copyResult} disabled={convertedWorth == null} className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-violet-300 hover:text-violet-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 sm:flex-none">{copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Clipboard className="h-4 w-4" aria-hidden="true" />}{copied ? "Copied" : "Copy result"}</button>
                <button type="button" onClick={saveImage} disabled={convertedWorth == null} className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-violet-300 hover:text-violet-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 sm:flex-none"><Download className="h-4 w-4" aria-hidden="true" />Save image</button>
                <a href={profile.htmlUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 sm:flex-none">View GitHub <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>
              </div>
            </div>
            {actionMessage && <p role="status" className="px-4 pb-4 text-xs text-slate-600 dark:text-slate-300 sm:px-5">{actionMessage}</p>}
          </div>
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400"><ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-300" aria-hidden="true" /><p>Only public profile and repository information is requested. Private repositories and private contribution activity are not included. Contribution data is supplied by a public graph service.</p></div>
        </section>}
      </main>
    </ToolPageShell>
  );
}
