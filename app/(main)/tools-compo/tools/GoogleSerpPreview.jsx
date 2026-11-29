"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Eye,
  Gauge,
  Monitor,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
} from "lucide-react";
import StudioPage from "./StudioPage";
import { StudioCard, StudioStat, STUDIO_FIELD, STUDIO_LABEL } from "./StudioUI";

const DEFAULTS = {
  title: "A clear, compelling page title that earns more clicks",
  description:
    "Preview your page metadata before publishing. Tune the title and description, check their rendered pixel width, and see how your search result may appear on desktop and mobile.",
  url: "https://example.com/guides/search-preview",
  date: "",
  showDate: false,
  device: "desktop",
  fontFamily: "Arial, sans-serif",
  titleSize: 20,
  titleWeight: "500",
  titleColor: "#1a0dab",
  descriptionSize: 14,
  descriptionColor: "#4d5156",
  urlColor: "#202124",
  customWidths: false,
  desktopTitleWidth: 600,
  desktopDescriptionWidth: 620,
  mobileTitleWidth: 360,
  mobileDescriptionWidth: 360,
  showFavicon: true,
  showBreadcrumb: true,
};

const PREVIEW_LIMITS = {
  desktop: { title: 600, description: 620 },
  mobile: { title: 360, description: 360 },
};

function graphemes(value) {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value), (part) => part.segment);
  }
  return Array.from(value);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;");
}

function ellipsizeToWidth(value, limit, context) {
  const ellipsis = "…";
  const parts = graphemes(value);
  while (parts.length && context.measureText(parts.join("") + ellipsis).width > limit) parts.pop();
  return context.measureText(ellipsis).width <= limit ? parts.join("").trimEnd() + ellipsis : "";
}

function fitSearchText(value, limit, maxLines, context) {
  const words = String(value || "").trim().split(/\s+/u).filter(Boolean);
  if (!words.length) return { lines: [], truncated: false, sourceWidth: 0, visibleWidth: 0 };

  const lines = [];
  let current = "";
  let truncated = false;
  for (const word of words) {
    const candidate = current ? current + " " + word : word;
    if (context.measureText(candidate).width <= limit) {
      current = candidate;
      continue;
    }
    if (lines.length >= maxLines - 1) {
      lines.push(ellipsizeToWidth(candidate, limit, context));
      truncated = true;
      current = "";
      break;
    }
    if (current) lines.push(current);
    current = word;
    if (context.measureText(current).width > limit) {
      if (lines.length >= maxLines - 1) {
        lines.push(ellipsizeToWidth(current, limit, context));
        truncated = true;
        current = "";
        break;
      }
      lines.push(ellipsizeToWidth(current, limit, context));
      truncated = true;
      current = "";
      break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  const sourceWidth = Math.max(0, ...words.map((word) => context.measureText(word).width));
  const visibleWidth = Math.max(0, ...lines.map((line) => context.measureText(line).width));
  return { lines, truncated, sourceWidth, visibleWidth };
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block">
        <span className={STUDIO_LABEL}>{label}</span>
        {children}
      </label>
      {hint && <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

function Toggle({ checked, onChange, title, detail }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-slate-200 p-3.5 dark:border-slate-700">
      <span>
        <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</span>
        {detail && <span className="mt-0.5 block text-xs leading-5 text-slate-500 dark:text-slate-400">{detail}</span>}
      </span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-purple-600" />
    </label>
  );
}

function WidthMeter({ label, width, limit, truncated }) {
  const percent = limit ? Math.min(100, Math.round((width / limit) * 100)) : 0;
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-200">{label}</span>
        <span className={truncated ? "font-bold text-amber-700 dark:text-amber-300" : "font-semibold text-slate-500 dark:text-slate-400"}>
          {Math.round(width)} / {limit} px{truncated ? " · truncated" : ""}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div className={"h-full rounded-full transition-all " + (truncated ? "bg-amber-500" : "bg-emerald-500")} style={{ width: percent + "%" }} />
      </div>
    </div>
  );
}

export default function GoogleSerpPreview() {
  const [settings, setSettings] = useState(DEFAULTS);
  const [copyStatus, setCopyStatus] = useState("");
  const [metrics, setMetrics] = useState(null);
  const update = (key, value) => setSettings((current) => ({ ...current, [key]: value }));
  const limits = useMemo(() => {
    const device = settings.device;
    if (!settings.customWidths) return PREVIEW_LIMITS[device];
    return device === "desktop"
      ? {
          title: Math.min(1200, Math.max(240, Number(settings.desktopTitleWidth) || 600)),
          description: Math.min(1400, Math.max(280, Number(settings.desktopDescriptionWidth) || 620)),
        }
      : {
          title: Math.min(700, Math.max(200, Number(settings.mobileTitleWidth) || 360)),
          description: Math.min(700, Math.max(200, Number(settings.mobileDescriptionWidth) || 360)),
        };
  }, [settings]);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return;
    context.font = settings.titleWeight + " " + settings.titleSize + "px " + settings.fontFamily;
    const title = fitSearchText(settings.title, limits.title, 1, context);
    const titleSourceWidth = context.measureText(settings.title).width;
    context.font = "400 " + settings.descriptionSize + "px " + settings.fontFamily;
    const fullDescription = (settings.showDate && settings.date.trim() ? settings.date.trim() + " — " : "") + settings.description;
    const description = fitSearchText(fullDescription, limits.description, 2, context);
    const descriptionSourceWidth = context.measureText(fullDescription).width;
    const nextMetrics = {
      title: { ...title, sourceWidth: titleSourceWidth },
      description: { ...description, sourceWidth: descriptionSourceWidth },
    };
    const frame = window.requestAnimationFrame(() => setMetrics(nextMetrics));
    return () => window.cancelAnimationFrame(frame);
  }, [settings, limits]);

  const visibleTitle = metrics?.title?.lines?.[0] ?? settings.title;
  const descriptionLines = metrics?.description?.lines ?? (settings.description ? [settings.description] : []);
  const textStyle = { fontFamily: settings.fontFamily };
  const metadataText = "<title>" + escapeHtml(settings.title) + "</title>\n<meta name=\"description\" content=\"" + escapeHtml(settings.description) + "\">";
  const activeTitleLimit = limits.title;
  const activeDescriptionLimit = limits.description;

  const copy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus(label + " copied");
    } catch {
      const input = document.createElement("textarea");
      input.value = value;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      const copied = document.execCommand("copy");
      input.remove();
      setCopyStatus(copied ? label + " copied" : "Clipboard access is unavailable");
    }
    window.setTimeout(() => setCopyStatus(""), 2200);
  };

  const reset = () => {
    setSettings(DEFAULTS);
    setCopyStatus("");
  };

  return (
    <StudioPage
      title="Google SERP Preview Tool"
      description="Preview search snippets with browser-measured pixel widths. Refine your title and meta description, compare desktop and mobile layouts, and copy your tags. Everything stays on your device."
      category="Developer"
      href="/tools/google-serp-preview"
      icon={Search}
      badge="Pixel-Accurate SEO Preview"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Title width" value={metrics ? Math.round(metrics.title.sourceWidth) + " px" : "Measuring"} icon={Gauge} />
        <StudioStat label="Description width" value={metrics ? Math.round(metrics.description.sourceWidth) + " px" : "Measuring"} icon={Sparkles} />
        <StudioStat label="Preview device" value={settings.device === "desktop" ? "Desktop" : "Mobile"} icon={settings.device === "desktop" ? Monitor : Smartphone} />
        <StudioStat label="Processing" value="On-device" icon={Check} />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="space-y-5">
          <StudioCard className="p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Search result content</h2>
                <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Edit your snippet and see the rendered result update instantly.</p>
              </div>
              <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-300 dark:hover:text-purple-300"><RotateCcw className="h-3.5 w-3.5" />Reset sample</button>
            </div>
            <div className="space-y-4">
              <Field label="Page URL" hint="The protocol is hidden in the simulated result.">
                <input className={STUDIO_FIELD} value={settings.url} onChange={(event) => update("url", event.target.value)} placeholder="https://example.com/page" />
              </Field>
              <Field label="SEO title" hint="Google may rewrite titles. This preview checks the text you provide.">
                <input className={STUDIO_FIELD} value={settings.title} onChange={(event) => update("title", event.target.value)} placeholder="Enter your page title" maxLength={300} />
              </Field>
              <Field label="Meta description">
                <textarea className={STUDIO_FIELD + " min-h-32 resize-y"} value={settings.description} onChange={(event) => update("description", event.target.value)} placeholder="Write a concise, useful summary of the page…" maxLength={1000} />
              </Field>
              <Toggle checked={settings.showDate} onChange={(value) => update("showDate", value)} title="Show a date in the snippet" detail="Simulate a dated result such as a recently updated article." />
              {settings.showDate && <Field label="Snippet date"><input className={STUDIO_FIELD} value={settings.date} onChange={(event) => update("date", event.target.value)} placeholder="Updated May 18, 2026" /></Field>}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => copy(metadataText, "Meta tags")} className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-purple-700"><Copy className="h-4 w-4" />Copy meta tags</button>
              <button type="button" onClick={() => copy(settings.title, "Title")} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200 dark:hover:text-purple-300"><Copy className="h-4 w-4" />Copy title</button>
              {copyStatus && <span role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{copyStatus}</span>}
            </div>
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Preview controls</h2>
              <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Choose the viewport and tune pixel limits, type, and colors.</p>
            </div>
            <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {[{ id: "desktop", label: "Desktop", icon: Monitor }, { id: "mobile", label: "Mobile", icon: Smartphone }].map((device) => {
                const Icon = device.icon;
                return <button key={device.id} type="button" onClick={() => update("device", device.id)} aria-pressed={settings.device === device.id} className={"inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold transition " + (settings.device === device.id ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500 dark:text-slate-400")}><Icon className="h-4 w-4" />{device.label}</button>;
              })}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Font family">
                <select className={STUDIO_FIELD} value={settings.fontFamily} onChange={(event) => update("fontFamily", event.target.value)}>
                  <option value="Arial, sans-serif">Arial</option><option value="Roboto, Arial, sans-serif">Roboto</option><option value="Inter, Arial, sans-serif">Inter</option><option value="Georgia, serif">Georgia</option>
                </select>
              </Field>
              <Field label="Title weight">
                <select className={STUDIO_FIELD} value={settings.titleWeight} onChange={(event) => update("titleWeight", event.target.value)}>
                  <option value="400">Regular</option><option value="500">Medium</option><option value="600">Semibold</option><option value="700">Bold</option>
                </select>
              </Field>
              <Field label="Title font size"><input className={STUDIO_FIELD} type="number" min="16" max="28" value={settings.titleSize} onChange={(event) => update("titleSize", Math.min(28, Math.max(16, Number(event.target.value) || 20)))} /></Field>
              <Field label="Description font size"><input className={STUDIO_FIELD} type="number" min="12" max="18" value={settings.descriptionSize} onChange={(event) => update("descriptionSize", Math.min(18, Math.max(12, Number(event.target.value) || 14)))} /></Field>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[["titleColor", "Title color"], ["descriptionColor", "Description color"], ["urlColor", "URL color"]].map(([key, label]) => <label key={key} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">{label}<input type="color" aria-label={label} value={settings[key]} onChange={(event) => update(key, event.target.value)} className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0" /></label>)}
            </div>
            <div className="mt-4 space-y-3">
              <Toggle checked={settings.showFavicon} onChange={(value) => update("showFavicon", value)} title="Show favicon" />
              <Toggle checked={settings.showBreadcrumb} onChange={(value) => update("showBreadcrumb", value)} title="Show breadcrumb path" detail="Display the URL as a clean breadcrumb below the result title." />
              <Toggle checked={settings.customWidths} onChange={(value) => update("customWidths", value)} title="Set custom truncation widths" detail="Adjust the title and description pixel budgets for each viewport." />
            </div>
            {settings.customWidths && (
              <div className="mt-4 grid gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-950/50 sm:grid-cols-2">
                <Field label="Desktop title limit (px)"><input className={STUDIO_FIELD} type="number" min="240" max="1200" value={settings.desktopTitleWidth} onChange={(event) => update("desktopTitleWidth", event.target.value)} /></Field>
                <Field label="Desktop description limit (px)"><input className={STUDIO_FIELD} type="number" min="280" max="1400" value={settings.desktopDescriptionWidth} onChange={(event) => update("desktopDescriptionWidth", event.target.value)} /></Field>
                <Field label="Mobile title limit (px)"><input className={STUDIO_FIELD} type="number" min="200" max="700" value={settings.mobileTitleWidth} onChange={(event) => update("mobileTitleWidth", event.target.value)} /></Field>
                <Field label="Mobile description limit (px)"><input className={STUDIO_FIELD} type="number" min="200" max="700" value={settings.mobileDescriptionWidth} onChange={(event) => update("mobileDescriptionWidth", event.target.value)} /></Field>
              </div>
            )}
          </StudioCard>
        </div>

        <div className="space-y-5">
          <StudioCard className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
              <div><h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><Eye className="h-5 w-5 text-purple-600" />Live Google-style preview</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Widths are measured in your browser using the selected font.</p></div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">100% client-side</span>
            </div>
            <div className="p-5 sm:p-7">
              <div className="mx-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-7" style={{ maxWidth: settings.device === "mobile" ? "430px" : "720px", ...textStyle }}>
                <div className="mb-6 flex items-center gap-2 text-slate-500"><span className="text-2xl font-bold tracking-tight text-blue-600">G</span><span className="text-sm">Search result preview</span></div>
                <div className="flex min-w-0 items-center gap-3">
                  {settings.showFavicon && <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">{(settings.url.replace(/^https?:\/\//i, "").split(/[/.]/u).filter(Boolean)[0] || "W").slice(0, 1).toUpperCase()}</span>}
                  <div className="min-w-0">
                    <div className="truncate text-sm" style={{ color: settings.urlColor }}>{settings.url.replace(/^https?:\/\//i, "").replace(/\/$/u, "") || "example.com"}</div>
                    {settings.showBreadcrumb && <div className="truncate text-xs text-slate-500 dark:text-slate-400">{settings.url.replace(/^https?:\/\//i, "").split("/").filter(Boolean).slice(1).join(" › ") || "Home"}</div>}
                  </div>
                </div>
                <div className="mt-2 max-w-full overflow-hidden text-ellipsis whitespace-nowrap" style={{ maxWidth: activeTitleLimit, color: settings.titleColor, fontSize: settings.titleSize, fontWeight: settings.titleWeight, lineHeight: 1.35 }} title={settings.title}>{visibleTitle}</div>
                <div className="mt-1 space-y-0.5 overflow-hidden text-sm leading-5" style={{ maxWidth: activeDescriptionLimit, color: settings.descriptionColor, fontSize: settings.descriptionSize, lineHeight: 1.5 }} aria-label="Truncated meta description">
                  {descriptionLines.map((line, index) => <div key={index} className="overflow-hidden text-ellipsis whitespace-nowrap" title={line}>{line}</div>)}
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <WidthMeter label="Title" width={metrics?.title?.visibleWidth || 0} limit={limits.title} truncated={Boolean(metrics?.title?.truncated)} />
                <WidthMeter label="Description · max line" width={metrics?.description?.visibleWidth || 0} limit={limits.description} truncated={Boolean(metrics?.description?.truncated)} />
              </div>
              <p className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs leading-5 text-slate-600 dark:bg-slate-950/60 dark:text-slate-300">Search engines can rewrite snippets and display widths vary by query, device, and font rendering. This pixel-based preview is an editing aid, not a guarantee of the live result.</p>
            </div>
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Pixel width check</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">We measure the full text and simulate a one-line title plus a two-line description for the selected profile.</p>
            <div className="mt-4 space-y-3">
              <WidthMeter label="SEO title" width={metrics?.title?.sourceWidth || 0} limit={activeTitleLimit} truncated={Boolean(metrics?.title?.truncated)} />
              <WidthMeter label="Meta description" width={metrics?.description?.sourceWidth || 0} limit={activeDescriptionLimit * 2} truncated={Boolean(metrics?.description?.truncated)} />
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-xs leading-5 text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-200"><Sparkles className="mt-0.5 h-4 w-4 shrink-0" /><p>Widths use CanvasRenderingContext2D.measureText() with your selected font, size, and title weight. All text stays in this browser tab.</p></div>
          </StudioCard>
        </div>
      </div>
    </StudioPage>
  );
}
