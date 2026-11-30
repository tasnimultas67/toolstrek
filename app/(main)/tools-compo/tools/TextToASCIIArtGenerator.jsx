"use client";

import { useMemo, useState } from "react";
import { AlignLeft, Check, Copy, Download, FileText, RotateCcw, Sparkles, Trash2, Type } from "lucide-react";
import StudioPage from "./StudioPage";
import { SelectField, STUDIO_FIELD, STUDIO_LABEL, StudioCard, StudioStat } from "./StudioUI";
import { ASCII_FONTS, renderAsciiArt } from "./text-to-ascii-art/asciiArtData";

const SAMPLE_TEXT = "TOOLS TREK";
const GLYPH_OPTIONS = ["#", "@", "*", "+", ".", "$", "█", "▓", "░"];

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

async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return true;
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("Clipboard access is unavailable");
  return true;
}

export default function TextToASCIIArtGenerator() {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [fontId, setFontId] = useState("standard");
  const [glyph, setGlyph] = useState("#");
  const [letterSpacing, setLetterSpacing] = useState(1);
  const [lineSpacing, setLineSpacing] = useState(1);
  const [maxColumns, setMaxColumns] = useState(56);
  const [wrapLines, setWrapLines] = useState(true);
  const [alignment, setAlignment] = useState("left");
  const [previewSize, setPreviewSize] = useState(10);
  const [status, setStatus] = useState("");

  const output = useMemo(
    () => renderAsciiArt({ text, fontId, glyph, letterSpacing, lineSpacing, maxColumns, wrapLines, alignment }),
    [text, fontId, glyph, letterSpacing, lineSpacing, maxColumns, wrapLines, alignment]
  );
  const outputLines = output ? output.split("\n") : [];
  const outputWidth = outputLines.reduce((width, line) => Math.max(width, line.length), 0);

  const flashStatus = (message) => {
    setStatus(message);
    window.setTimeout(() => setStatus(""), 2200);
  };

  const handleCopy = async () => {
    try {
      await copyText(output);
      flashStatus("ASCII art copied");
    } catch {
      flashStatus("Clipboard access is unavailable");
    }
  };

  const handleDownload = () => {
    const url = URL.createObjectURL(new Blob([output], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "text-ascii-art.txt";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    flashStatus("Text file downloaded");
  };

  return (
    <StudioPage
      title="Text to ASCII Art Generator"
      description="Turn a heading, name, or message into copy-ready text art. Choose from five bundled lettering styles, adjust the character set and spacing, and keep long lines readable with responsive wrapping. Everything runs locally in your browser."
      category="Text"
      href="/tools/text-to-ascii-art-generator"
      icon={Type}
      badge="Text Art Studio"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Input characters" value={Array.from(text).length.toLocaleString()} icon={Type} />
        <StudioStat label="Output rows" value={outputLines.length.toLocaleString()} icon={FileText} />
        <StudioStat label="Output width" value={`${outputWidth} cols`} icon={AlignLeft} />
        <StudioStat label="Selected style" value={ASCII_FONTS.find((font) => font.id === fontId)?.name || "Standard"} icon={Sparkles} />
      </div>

      <StudioCard className="overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Lettering workspace</h2>
            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Your preview updates as you type. Paste the result into plain-text notes, messages, README files, and code comments.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { setText(SAMPLE_TEXT); setStatus(""); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200"><RotateCcw className="h-3.5 w-3.5" />Load sample</button>
            <button type="button" onClick={() => { setText(""); setStatus(""); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-rose-300 hover:text-rose-700 dark:border-slate-700 dark:text-slate-200"><Trash2 className="h-3.5 w-3.5" />Clear</button>
          </div>
        </div>

        <div className="grid items-start gap-5 p-5 sm:p-6 xl:grid-cols-[0.85fr_1.15fr]">
          <section className="space-y-5">
            <Field label="Your text" hint="Basic Latin letters, numbers, punctuation, and line breaks are supported. Unsupported characters render as a question mark.">
              <textarea value={text} onChange={(event) => setText(event.target.value.slice(0, 240))} maxLength={240} placeholder="Type a name, phrase, or heading…" className={`${STUDIO_FIELD} min-h-32 resize-y font-mono text-sm leading-6`} />
            </Field>
            <div>
              <span className={STUDIO_LABEL}>Choose a bundled style</span>
              <div className="grid gap-2 sm:grid-cols-2">
                {ASCII_FONTS.map((font) => {
                  const preview = renderAsciiArt({ text: "ART", fontId: font.id, glyph: font.previewGlyph, letterSpacing: 0, lineSpacing: 0, maxColumns: 24, wrapLines: false, alignment: "left" });
                  return (
                    <button key={font.id} type="button" aria-pressed={fontId === font.id} onClick={() => setFontId(font.id)} className={`min-w-0 rounded-2xl border p-3 text-left transition ${fontId === font.id ? "border-purple-400 bg-purple-50/70 ring-2 ring-purple-100 dark:border-purple-700 dark:bg-purple-950/30 dark:ring-purple-950" : "border-slate-200 hover:border-purple-300 dark:border-slate-700 dark:hover:border-purple-700"}`}>
                      <span className="flex items-center justify-between gap-2"><span className="text-sm font-bold text-slate-900 dark:text-white">{font.name}</span>{fontId === font.id && <Check className="h-4 w-4 text-purple-700 dark:text-purple-300" />}</span>
                      <span className="mt-1 block text-[11px] leading-4 text-slate-500 dark:text-slate-400">{font.description}</span>
                      <pre className="mt-2 overflow-hidden whitespace-pre text-[8px] leading-[1.15] text-slate-700 dark:text-slate-200">{preview}</pre>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField id="ascii-glyph" label="Output character" value={glyph} onChange={setGlyph} options={GLYPH_OPTIONS.map((value) => ({ value, label: `${value}  ${value === "█" || value === "▓" || value === "░" ? "Unicode block" : "ASCII"}` }))} help="Pick the character used to draw each stroke." />
              <SelectField id="ascii-alignment" label="Alignment" value={alignment} onChange={setAlignment} options={[{ value: "left", label: "Left" }, { value: "center", label: "Center" }, { value: "right", label: "Right" }]} help="Center and right align within the generated output width." />
              <Field label={`Letter spacing · ${letterSpacing}`}>
                <input type="range" min="0" max="4" step="1" value={letterSpacing} onChange={(event) => setLetterSpacing(Number(event.target.value))} className="mt-1 w-full accent-purple-600" />
              </Field>
              <Field label={`Space between lines · ${lineSpacing}`}>
                <input type="range" min="0" max="3" step="1" value={lineSpacing} onChange={(event) => setLineSpacing(Number(event.target.value))} className="mt-1 w-full accent-purple-600" />
              </Field>
            </div>
            <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
              <label className="flex items-center justify-between gap-3">
                <span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Wrap long text</span><span className="mt-0.5 block text-xs leading-5 text-slate-500 dark:text-slate-400">Wrap at a word boundary to fit narrow messages and terminals.</span></span>
                <input type="checkbox" checked={wrapLines} onChange={(event) => setWrapLines(event.target.checked)} className="h-4 w-4 shrink-0 accent-purple-600" />
              </label>
              {wrapLines && (
                <Field label={`Maximum output width · ${maxColumns} columns`}>
                  <input type="range" min="20" max="100" step="2" value={maxColumns} onChange={(event) => setMaxColumns(Number(event.target.value))} className="mt-2 w-full accent-purple-600" />
                </Field>
              )}
            </div>
          </section>

          <section className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div><h3 className="text-sm font-bold text-slate-900 dark:text-white">Live ASCII preview</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{outputWidth} columns · {outputLines.length} rows · plain-text output</p></div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400"><span>Preview size</span><input aria-label="Preview font size" type="range" min="8" max="16" value={previewSize} onChange={(event) => setPreviewSize(Number(event.target.value))} className="w-20 accent-purple-600" /></label>
            </div>
            <pre aria-label="Generated ASCII art" className="min-h-[22rem] max-h-[36rem] overflow-auto rounded-2xl border border-slate-800 bg-slate-950 p-4 text-slate-100 shadow-inner sm:p-5" style={{ fontSize: `${previewSize}px`, lineHeight: 1.25 }}>{output || "Your ASCII art will appear here…"}</pre>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" onClick={handleCopy} disabled={!output} className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-purple-600 dark:hover:bg-purple-500"><Copy className="h-4 w-4" />Copy ASCII art</button>
              <button type="button" onClick={handleDownload} disabled={!output} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"><Download className="h-4 w-4" />Download .txt</button>
              {status && <span role="status" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"><Check className="h-3.5 w-3.5" />{status}</span>}
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Font package</span><p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-200">5 local styles</p></div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Character</span><p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-200">{glyph} {GLYPH_OPTIONS.includes(glyph) ? "selected" : ""}</p></div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Storage</span><p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-200">No upload or install</p></div>
            </div>
          </section>
        </div>
      </StudioCard>

      <StudioCard className="p-5 sm:p-6">
        <div className="flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Sparkles className="h-5 w-5" /></div><div><h2 className="font-bold text-slate-900 dark:text-white">Made for copy-and-paste workflows</h2><p className="mt-1 max-w-4xl text-sm leading-6 text-slate-600 dark:text-slate-300">The generator uses bundled bitmap glyphs for consistent output without a network request. Tune the stroke character and spacing for chat, README headings, terminal banners, or compact notes; the generated text stays editable and portable.</p></div></div>
      </StudioCard>
    </StudioPage>
  );
}
