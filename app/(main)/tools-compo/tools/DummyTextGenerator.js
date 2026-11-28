"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlignLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clipboard,
  Code2,
  Download,
  FileText,
  Hash,
  Languages,
  List,
  ListOrdered,
  RefreshCw,
  Settings2,
  Sparkles,
  Type,
  WandSparkles,
} from "lucide-react";
import BackButton from "@/components/BackButton";
import FavoriteButton from "@/components/FavoriteButton";
import toolsData from "@/lib/toolsData.json";
import ToolPageShell from "../ToolPageShell";
import {
  DUMMY_TEXT_LANGUAGES,
  generateDummyText,
  getDummyTextLanguage,
} from "@/lib/dummyTextLanguages";

const MODE_CONFIG = {
  words: { label: "Words", icon: Type, min: 1, max: 3000, step: 10 },
  characters: { label: "Characters", icon: Hash, min: 10, max: 20000, step: 50 },
  paragraphs: { label: "Paragraphs", icon: AlignLeft, min: 1, max: 50, step: 1 },
  sentences: { label: "Sentences", icon: List, min: 1, max: 500, step: 5 },
};
const MODE_DEFAULT_COUNTS = { words: 180, characters: 1000, paragraphs: 3, sentences: 12 };

const FIELD_CLASS =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-purple-700 dark:focus:ring-purple-950";
const LABEL_CLASS =
  "mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400";
const CARD_CLASS =
  "rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

function getInitialSettings(language) {
  return {
    mode: "words",
    count: language.id === "english" ? 180 : 160,
    wordsPerSentence: 12,
    sentencesPerParagraph: 4,
    format: "plain",
    structure: "prose",
    theme: language.id === "english" ? "lorem" : "native",
    paragraphSpacing: "double",
    textCase: "sentence",
    includeHeading: false,
    heading: language.heading,
    customWords: "",
    seed: `${language.id}-studio-2026`,
  };
}

export default function DummyTextGenerator({ languageId = "english" }) {
  const language = getDummyTextLanguage(languageId) || getDummyTextLanguage("english");
  const [settings, setSettings] = useState(() => getInitialSettings(language));
  const [generated, setGenerated] = useState(() =>
    generateDummyText(language, getInitialSettings(language)),
  );
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const copyTimer = useRef(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const updateSetting = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const generate = (nextSettings = settings) => {
    setSettings(nextSettings);
    setGenerated(generateDummyText(language, nextSettings));
    setCopied(false);
    setCopyError(false);
  };

  const setMode = (mode) => {
    setSettings((current) => ({
      ...current,
      mode,
      count: MODE_DEFAULT_COUNTS[mode],
    }));
  };

  const randomizeSeed = () => {
    const next = {
      ...settings,
      seed: `${language.id}-${Math.random().toString(36).slice(2, 9)}`,
    };
    generate(next);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generated.text);
      setCopied(true);
      setCopyError(false);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError(true);
      setCopied(false);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopyError(false), 2600);
    }
  };

  const handleDownload = () => {
    const extension = settings.format === "html" ? "html" : settings.format === "markdown" ? "md" : "txt";
    const contents = settings.format === "html"
      ? `<!doctype html>\n<html lang="${language.locale}" dir="${language.direction}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${language.title}</title>\n</head>\n<body>\n${generated.text}\n</body>\n</html>`
      : generated.text;
    const mime = settings.format === "html" ? "text/html;charset=utf-8" : "text/plain;charset=utf-8";
    const url = URL.createObjectURL(new Blob([contents], { type: mime }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${language.id}-dummy-text-${settings.mode}.${extension}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const modeConfig = MODE_CONFIG[settings.mode];
  const ModeIcon = modeConfig.icon;
  const countLabel = language.id === "chinese" && settings.mode === "words" ? "Text units" : modeConfig.label;
  const favoriteTool = toolsData.find((item) => item.link === language.route) || {
    link: language.route,
    title: language.title,
  };

  return (
    <ToolPageShell widthClassName="max-w-7xl">
      <main className="space-y-6 pb-10 text-slate-800 dark:text-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BackButton className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:border-purple-300 hover:text-purple-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-purple-300" />
            <span className="hidden h-5 w-px bg-slate-300 dark:bg-slate-700 sm:block" />
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span className="rounded-lg bg-purple-500/10 p-1.5 text-purple-700 dark:text-purple-300">
                <Languages className="h-4 w-4" />
              </span>
              Text Tools
            </span>
          </div>
          <FavoriteButton tool={favoriteTool} />
        </div>

        <section className="relative overflow-hidden rounded-3xl border border-purple-200/80 bg-gradient-to-br from-purple-50 via-white to-indigo-50 p-6 shadow-sm dark:border-purple-900/40 dark:from-slate-900 dark:via-purple-950/20 dark:to-slate-950 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full bg-purple-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-indigo-400/10 blur-3xl" />
          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-purple-800 dark:border-purple-800 dark:bg-purple-950/50 dark:text-purple-200">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  Multilingual Text Studio
                </span>
                <span className="rounded-full border border-slate-200 bg-white/70 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300">
                  {language.nativeName} · {language.locale.toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl">
                  {language.title}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
                  Shape realistic placeholder copy in {language.name}. Set the length, rhythm, layout, writing style, and export format, then copy or download your result.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/80 bg-white/75 p-4 shadow-xs backdrop-blur dark:border-slate-700 dark:bg-slate-900/75">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                <ModeIcon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Current output</div>
                <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">{generated.stats.words.toLocaleString()} {language.id === "chinese" ? "units" : "words"} · {generated.stats.paragraphs} paragraphs</div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
          <section className={`space-y-5 p-5 sm:p-6 xl:col-span-5 ${CARD_CLASS}`} aria-label="Generator settings">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                  <Settings2 className="h-5 w-5 text-purple-600 dark:text-purple-300" />
                  Generator controls
                </div>
                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Tune the text, then generate a fresh preview.</p>
              </div>
              <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">Local</span>
            </div>

            <div>
              <label className={LABEL_CLASS}>Output quantity</label>
              <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800 sm:grid-cols-4">
                {Object.entries(MODE_CONFIG).map(([id, item]) => {
                  const Icon = item.icon;
                  const active = settings.mode === id;
                  return (
                    <button
                      type="button"
                      key={id}
                      onClick={() => setMode(id)}
                      className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition ${active ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"}`}
                    >
                      <Icon className="h-3.5 w-3.5" /> {language.id === "chinese" && id === "words" ? "Units" : item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor="dummy-count" className="text-sm font-semibold text-slate-700 dark:text-slate-200">{countLabel}</label>
                <input
                  id="dummy-count"
                  className={`${FIELD_CLASS} w-28 py-2 text-right font-semibold tabular-nums`}
                  type="number"
                  min={modeConfig.min}
                  max={modeConfig.max}
                  value={settings.count}
                  onChange={(event) => updateSetting("count", Math.max(modeConfig.min, Math.min(modeConfig.max, Number(event.target.value) || modeConfig.min)))}
                />
              </div>
              <input
                className="h-2 w-full cursor-pointer accent-purple-600"
                type="range"
                min={modeConfig.min}
                max={modeConfig.max}
                step={modeConfig.step}
                value={Math.min(settings.count, modeConfig.max)}
                onChange={(event) => updateSetting("count", Number(event.target.value))}
                aria-label={`${countLabel} amount`}
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-400"><span>{modeConfig.min.toLocaleString()}</span><span>{modeConfig.max.toLocaleString()} max</span></div>
            </div>

            {language.id === "english" && <div>
              <label className={LABEL_CLASS} htmlFor="dummy-theme">Vocabulary theme</label>
              <select id="dummy-theme" className={FIELD_CLASS} value={settings.theme} onChange={(event) => updateSetting("theme", event.target.value)}>
                <option value="lorem">Classic Lorem Ipsum</option><option value="tech">Tech Speak</option><option value="scifi">Sci-Fi</option>
              </select>
            </div>}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS} htmlFor="dummy-sentence-length">{language.id === "chinese" ? "Text units per sentence" : "Words per sentence"}</label>
                <input id="dummy-sentence-length" className={FIELD_CLASS} type="number" min="3" max="30" value={settings.wordsPerSentence} onChange={(event) => updateSetting("wordsPerSentence", Math.max(3, Math.min(30, Number(event.target.value) || 3)))} />
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="dummy-sentences-per-paragraph">Sentences per paragraph</label>
                <input id="dummy-sentences-per-paragraph" className={FIELD_CLASS} type="number" min="1" max="20" value={settings.sentencesPerParagraph} onChange={(event) => updateSetting("sentencesPerParagraph", Math.max(1, Math.min(20, Number(event.target.value) || 1)))} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS} htmlFor="dummy-format">Output format</label>
                <select id="dummy-format" className={FIELD_CLASS} value={settings.format} onChange={(event) => updateSetting("format", event.target.value)}>
                  <option value="plain">Plain text</option><option value="markdown">Markdown</option><option value="html">HTML markup</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="dummy-structure">Content structure</label>
                <select id="dummy-structure" className={FIELD_CLASS} value={settings.structure} onChange={(event) => updateSetting("structure", event.target.value)}>
                  <option value="prose">Paragraphs</option><option value="bullets">Bulleted list</option><option value="numbered">Numbered list</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="dummy-case">Letter case</label>
                <select id="dummy-case" className={FIELD_CLASS} value={settings.textCase} onChange={(event) => updateSetting("textCase", event.target.value)}>
                  <option value="sentence">Sentence case</option><option value="lower">lowercase</option><option value="upper">UPPERCASE</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS} htmlFor="dummy-spacing">Paragraph spacing</label>
                <select id="dummy-spacing" className={FIELD_CLASS} value={settings.paragraphSpacing} onChange={(event) => updateSetting("paragraphSpacing", event.target.value)}>
                  <option value="double">Blank line</option><option value="single">Single line</option>
                </select>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
              <label className="flex cursor-pointer items-start gap-3">
                <input className="mt-1 h-4 w-4 accent-purple-600" type="checkbox" checked={settings.includeHeading} onChange={(event) => updateSetting("includeHeading", event.target.checked)} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Add a section heading</span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-slate-400">Include a custom title in the exported text.</span>
                </span>
              </label>
              {settings.includeHeading && <input className={`${FIELD_CLASS} mt-3`} value={settings.heading} onChange={(event) => updateSetting("heading", event.target.value)} aria-label="Section heading" maxLength={100} />}
            </div>

            <div>
              <label className={LABEL_CLASS} htmlFor="dummy-custom-words">Custom vocabulary</label>
              <textarea id="dummy-custom-words" className={`${FIELD_CLASS} min-h-20 resize-y`} value={settings.customWords} onChange={(event) => updateSetting("customWords", event.target.value)} placeholder="Optional: add words separated by commas or new lines" />
              <p className="mt-1.5 text-[11px] leading-4 text-slate-500 dark:text-slate-400">When supplied, your own vocabulary powers the generated copy.</p>
            </div>

            <div>
              <label className={LABEL_CLASS} htmlFor="dummy-seed">Repeatable seed</label>
              <div className="flex gap-2">
                <input id="dummy-seed" className={FIELD_CLASS} value={settings.seed} onChange={(event) => updateSetting("seed", event.target.value)} maxLength={60} />
                <button type="button" onClick={randomizeSeed} className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200" title="Generate a new variation">
                  <RefreshCw className="h-4 w-4" /><span className="hidden sm:inline">New seed</span>
                </button>
              </div>
              <p className="mt-1.5 text-[11px] leading-4 text-slate-500 dark:text-slate-400">The same seed and settings reproduce the same output.</p>
            </div>

            <button type="button" onClick={() => generate()} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 dark:bg-purple-600 dark:hover:bg-purple-500">
              <WandSparkles className="h-4 w-4" /> Generate {language.name} text
            </button>

            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Quick presets</div>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Short sample", mode: "paragraphs", count: 2 },
                  { label: "Article preview", mode: "words", count: 240 },
                  { label: "Long-form", mode: "words", count: 1200 },
                ].map((preset) => (
                  <button key={preset.label} type="button" onClick={() => generate({ ...settings, mode: preset.mode, count: preset.count })} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:text-purple-300">{preset.label}</button>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-5 xl:col-span-7" aria-label="Generated text">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: language.id === "chinese" ? "Units" : "Words", value: generated.stats.words, icon: Type },
                { label: "Characters", value: generated.stats.characters, icon: Hash },
                { label: "Paragraphs", value: generated.stats.paragraphs, icon: AlignLeft },
                { label: "Sentences", value: generated.stats.sentences, icon: ListOrdered },
              ].map((stat) => {
                const Icon = stat.icon;
                return <div key={stat.label} className={`flex min-w-0 items-center justify-between gap-2 p-3 sm:p-4 ${CARD_CLASS}`}>
                  <div className="min-w-0"><div className="text-[10px] font-bold uppercase tracking-wide text-slate-400 sm:text-[11px]">{stat.label}</div><div className="mt-1 truncate text-lg font-extrabold tabular-nums text-slate-900 dark:text-white sm:text-xl">{stat.value.toLocaleString()}</div></div>
                  <Icon className="h-4 w-4 shrink-0 text-purple-500/70 sm:h-5 sm:w-5" />
                </div>;
              })}
            </div>

            <div className={`overflow-hidden ${CARD_CLASS}`}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60 sm:px-5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-purple-600 dark:text-purple-300" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Generated preview</span>
                  {settings.format === "html" && <span className="rounded-md bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">HTML</span>}
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={handleDownload} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-purple-300" title="Download generated text">
                    <Download className="h-3.5 w-3.5" /><span className="hidden sm:inline">Download</span>
                  </button>
                  <button type="button" onClick={handleCopy} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition ${copied ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300" : "border-purple-700 bg-purple-700 text-white hover:bg-purple-800 dark:border-purple-600 dark:bg-purple-600 dark:hover:bg-purple-500"}`}>
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Clipboard className="h-3.5 w-3.5" />}{copied ? "Copied" : "Copy text"}
                  </button>
                </div>
              </div>
              <div className="relative">
                <pre dir={language.direction} className="min-h-[420px] max-h-[720px] overflow-auto whitespace-pre-wrap break-words p-5 text-sm leading-7 text-slate-700 [overflow-wrap:anywhere] dark:text-slate-200 sm:min-h-[560px] sm:p-7 sm:text-base" aria-live="polite">{generated.text}</pre>
                {copyError && <div role="status" className="absolute bottom-3 left-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 shadow-sm dark:border-rose-900 dark:bg-rose-950/70 dark:text-rose-200">Clipboard access was unavailable. Select and copy the preview instead.</div>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:px-5">
                <span className="inline-flex items-center gap-1.5"><Code2 className="h-3.5 w-3.5" /> Output: {settings.format === "plain" ? "Plain text" : settings.format === "markdown" ? "Markdown" : "HTML markup"}</span>
                <span dir="auto">Writing direction: {language.direction === "rtl" ? "right to left" : "left to right"}</span>
              </div>
              <div className="border-t border-slate-100 px-4 py-2.5 text-[11px] leading-5 text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:px-5">Statistics count the generated body; formatting wrappers and an optional heading are excluded.</div>
            </div>

            <details className={`group p-4 sm:p-5 ${CARD_CLASS}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-slate-800 marker:hidden dark:text-slate-100">
                <span className="flex items-center gap-2"><Languages className="h-4 w-4 text-purple-600 dark:text-purple-300" /> Explore language editions</span>
                <ChevronDown className="h-4 w-4 text-slate-400 transition group-open:rotate-180" />
              </summary>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {DUMMY_TEXT_LANGUAGES.map((item) => (
                  <Link key={item.id} href={item.route} aria-current={item.id === language.id ? "page" : undefined} className={`flex min-w-0 items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${item.id === language.id ? "border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/30 dark:text-purple-200" : "border-slate-200 text-slate-600 hover:border-purple-300 hover:bg-purple-50/50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"}`}>
                    <span className="truncate">{item.name}</span><span className="shrink-0 opacity-70">{item.nativeName}</span>
                  </Link>
                ))}
              </div>
            </details>
          </section>
        </div>

        <section className={`p-5 sm:p-6 ${CARD_CLASS}`}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Built for flexible layouts</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">Use the generated copy to test page designs, localization layouts, forms, and editorial components. Text is generated in your browser and is not uploaded.</p>
            </div>
            <Link href="/tools/dummy-text-generator" className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:text-purple-300 sm:self-auto">
              English generator <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </ToolPageShell>
  );
}
