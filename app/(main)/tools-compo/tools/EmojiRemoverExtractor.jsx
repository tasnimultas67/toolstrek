"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ClipboardPaste,
  Copy,
  Download,
  Eraser,
  FileText,
  RotateCcw,
  Smile,
  Sparkles,
  Tags,
  Trash2,
} from "lucide-react";
import StudioPage from "./StudioPage";
import { StudioCard, StudioStat, STUDIO_FIELD, STUDIO_LABEL } from "./StudioUI";

const SAMPLE_TEXT = "Team update 👨‍👩‍👧‍👦: we launched the new product 🚀🎉! Thanks to Ana 👍🏽, Mei 🇨🇳, and everyone who helped 💜\n\nNext milestone: ship the mobile app 📱✨";
const EMOJI_CLUSTER = /(?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2}|\p{Emoji_Presentation}|\p{Emoji_Modifier}|[#*0-9]\uFE0F?\u20E3)/u;

function fallbackGraphemes(value) {
  const codePoints = Array.from(value);
  const clusters = [];
  const isRegional = (char) => {
    const code = char.codePointAt(0);
    return code >= 0x1f1e6 && code <= 0x1f1ff;
  };
  const isJoinerContinuation = (char) => /[\uFE0E\uFE0F\u20E3\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007F}]/u.test(char) || /\p{Mark}/u.test(char);

  for (let index = 0; index < codePoints.length; index += 1) {
    let cluster = codePoints[index];
    if (isRegional(cluster) && isRegional(codePoints[index + 1] || "")) {
      cluster += codePoints[index + 1];
      index += 1;
    }
    while (index + 1 < codePoints.length && isJoinerContinuation(codePoints[index + 1])) {
      cluster += codePoints[index + 1];
      index += 1;
    }
    while (codePoints[index + 1] === "\u200d" && index + 2 < codePoints.length) {
      cluster += codePoints[index + 1] + codePoints[index + 2];
      index += 2;
      while (index + 1 < codePoints.length && isJoinerContinuation(codePoints[index + 1])) {
        cluster += codePoints[index + 1];
        index += 1;
      }
    }
    clusters.push(cluster);
  }
  return clusters;
}

function splitGraphemes(value) {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value), (part) => part.segment);
  }
  return fallbackGraphemes(value);
}

function normalizeWhitespace(value, trimEdges) {
  let result = value.replace(/[ \t]{2,}/gu, " ").replace(/ *\n */gu, "\n").replace(/\n{3,}/gu, "\n\n");
  if (trimEdges) result = result.trim();
  return result;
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
      <span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</span>{detail && <span className="mt-0.5 block text-xs leading-5 text-slate-500 dark:text-slate-400">{detail}</span>}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-purple-600" />
    </label>
  );
}

export default function EmojiRemoverExtractor() {
  const [input, setInput] = useState(SAMPLE_TEXT);
  const [mode, setMode] = useState("remove");
  const [template, setTemplate] = useState("[emoji: {emoji}]");
  const [separator, setSeparator] = useState("newline");
  const [uniqueOnly, setUniqueOnly] = useState(false);
  const [sortMode, setSortMode] = useState("appearance");
  const [showCounts, setShowCounts] = useState(false);
  const [collapseWhitespace, setCollapseWhitespace] = useState(false);
  const [trimEdges, setTrimEdges] = useState(false);
  const [status, setStatus] = useState("");

  const analysis = useMemo(() => {
    const clusters = splitGraphemes(input);
    const emojiOccurrences = clusters.filter((cluster) => EMOJI_CLUSTER.test(cluster));
    const frequency = new Map();
    for (const emoji of emojiOccurrences) frequency.set(emoji, (frequency.get(emoji) || 0) + 1);
    const uniqueEmoji = [...frequency.keys()];
    let extracted = uniqueOnly ? uniqueEmoji : [...emojiOccurrences];
    if (sortMode === "frequency") {
      const order = new Map(uniqueEmoji.map((emoji, index) => [emoji, index]));
      extracted.sort((left, right) => frequency.get(right) - frequency.get(left) || order.get(left) - order.get(right));
      if (uniqueOnly) extracted = uniqueEmoji.sort((left, right) => frequency.get(right) - frequency.get(left) || uniqueEmoji.indexOf(left) - uniqueEmoji.indexOf(right));
    } else if (sortMode === "emoji") {
      extracted.sort((left, right) => left.codePointAt(0) - right.codePointAt(0));
    }

    let output = "";
    if (mode === "extract") {
      const delimiter = separator === "comma" ? ", " : separator === "space" ? " " : "\n";
      output = extracted.map((emoji) => showCounts && uniqueOnly ? emoji + "\t" + frequency.get(emoji) : emoji).join(delimiter);
    } else {
      let occurrence = 0;
      output = clusters.map((cluster) => {
        if (!EMOJI_CLUSTER.test(cluster)) return cluster;
        occurrence += 1;
        if (mode === "remove") return "";
        return template.replaceAll("{emoji}", cluster).replaceAll("{index}", String(occurrence));
      }).join("");
      if (mode === "remove" && collapseWhitespace) output = normalizeWhitespace(output, trimEdges);
    }

    return {
      output,
      emojiOccurrences,
      uniqueEmoji,
      totalGlyphs: emojiOccurrences.length,
      uniqueCount: uniqueEmoji.length,
      wordCount: input.trim() ? input.trim().split(/\s+/u).length : 0,
      characterCount: Array.from(input).length,
      frequency,
    };
  }, [input, mode, template, separator, uniqueOnly, sortMode, showCounts, collapseWhitespace, trimEdges]);

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(analysis.output);
      setStatus("Output copied");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = analysis.output;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      setStatus(copied ? "Output copied" : "Clipboard access is unavailable");
    }
    window.setTimeout(() => setStatus(""), 2200);
  };

  const pasteInput = async () => {
    try {
      setInput(await navigator.clipboard.readText());
      setStatus("Text pasted");
    } catch {
      setStatus("Allow clipboard access or paste with Ctrl/⌘ + V");
    }
    window.setTimeout(() => setStatus(""), 2600);
  };

  const downloadOutput = () => {
    const url = URL.createObjectURL(new Blob([analysis.output], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "emoji-processed.txt";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <StudioPage
      title="Emoji Remover & Extractor"
      description="Remove emoji from text, extract each emoji as a separate glyph, or replace them with custom tags. ZWJ families, flags, keycaps, and skin-tone sequences are handled as single emoji clusters. Processing stays in your browser."
      category="Text"
      href="/tools/emoji-remover-extractor"
      icon={Smile}
      badge="Unicode-Aware Text Studio"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Emoji glyphs" value={analysis.totalGlyphs} icon={Smile} />
        <StudioStat label="Unique emoji" value={analysis.uniqueCount} icon={Sparkles} />
        <StudioStat label="Words" value={analysis.wordCount} icon={FileText} />
        <StudioStat label="Code points" value={analysis.characterCount} icon={Tags} />
      </div>

      <StudioCard className="overflow-hidden">
        <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Emoji processing studio</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Choose what to do with emoji, then review and export the result.</p></div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={pasteInput} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200 dark:hover:text-purple-300"><ClipboardPaste className="h-3.5 w-3.5" />Paste</button>
              <button type="button" onClick={() => { setInput(SAMPLE_TEXT); setStatus(""); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200 dark:hover:text-purple-300"><RotateCcw className="h-3.5 w-3.5" />Load sample</button>
              <button type="button" onClick={() => { setInput(""); setStatus(""); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-rose-300 hover:text-rose-700 dark:border-slate-700 dark:text-slate-200 dark:hover:text-rose-300"><Trash2 className="h-3.5 w-3.5" />Clear</button>
            </div>
          </div>
        </div>

        <div className="grid items-start gap-5 p-5 sm:p-6 xl:grid-cols-2">
          <section className="space-y-4">
            <Field label="Text to process" hint="Paste any text. The tool scans Unicode grapheme clusters, not individual code points.">
              <textarea value={input} onChange={(event) => setInput(event.target.value)} placeholder="Paste or type text that contains emoji…" className={STUDIO_FIELD + " min-h-[19rem] resize-y font-mono text-sm leading-6"} />
            </Field>
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="group" aria-label="Emoji operation">
              {[{ id: "remove", label: "Remove", icon: Eraser }, { id: "extract", label: "Extract", icon: Smile }, { id: "replace", label: "Replace", icon: Tags }].map((item) => {
                const Icon = item.icon;
                return <button key={item.id} type="button" aria-pressed={mode === item.id} onClick={() => setMode(item.id)} className={"inline-flex min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-bold transition sm:gap-2 sm:text-sm " + (mode === item.id ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500 dark:text-slate-400")}><Icon className="h-4 w-4 shrink-0" />{item.label}</button>;
              })}
            </div>

            {mode === "extract" && (
              <div className="space-y-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Output separator">
                    <select className={STUDIO_FIELD} value={separator} onChange={(event) => setSeparator(event.target.value)}><option value="newline">New line</option><option value="comma">Comma + space</option><option value="space">Space</option></select>
                  </Field>
                  <Field label="Ordering">
                    <select className={STUDIO_FIELD} value={sortMode} onChange={(event) => setSortMode(event.target.value)}><option value="appearance">Keep source order</option><option value="frequency">Most frequent first</option><option value="emoji">Unicode order</option></select>
                  </Field>
                </div>
                <Toggle checked={uniqueOnly} onChange={setUniqueOnly} title="Extract unique emoji only" detail="Keep the first appearance of each glyph or sort the unique set." />
                {uniqueOnly && <Toggle checked={showCounts} onChange={setShowCounts} title="Include occurrence counts" detail="Append a tab-separated count after each unique emoji." />}
              </div>
            )}

            {mode === "replace" && (
              <Field label="Replacement template" hint="Use {emoji} for the original glyph and {index} for its position in the text.">
                <input className={STUDIO_FIELD} value={template} onChange={(event) => setTemplate(event.target.value)} placeholder="<emoji>{emoji}</emoji>" maxLength={100} />
              </Field>
            )}

            {mode === "remove" && (
              <div className="space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <Toggle checked={collapseWhitespace} onChange={setCollapseWhitespace} title="Clean extra spaces" detail="Collapse repeated spaces and excessive blank lines after removal." />
                {collapseWhitespace && <Toggle checked={trimEdges} onChange={setTrimEdges} title="Trim beginning and end" />}
              </div>
            )}
          </section>

          <section className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="emoji-output" className="text-sm font-bold text-slate-800 dark:text-slate-100">Processed output</label>
              <div className="flex gap-2">
                <button type="button" onClick={copyOutput} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200 dark:hover:text-purple-300"><Copy className="h-3.5 w-3.5" />Copy</button>
                <button type="button" onClick={downloadOutput} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200 dark:hover:text-purple-300"><Download className="h-3.5 w-3.5" />Save .txt</button>
              </div>
            </div>
            <textarea id="emoji-output" readOnly value={analysis.output} placeholder="Your transformed text will appear here…" className={STUDIO_FIELD + " min-h-[19rem] resize-y bg-slate-50 font-mono text-sm leading-6 dark:bg-slate-950/60"} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400"><span>{analysis.output.length.toLocaleString()} output characters</span>{status && <span role="status" className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300"><Check className="h-3.5 w-3.5" />{status}</span>}</div>
            {analysis.uniqueEmoji.length > 0 && (
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-950/40">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"><Sparkles className="h-4 w-4 text-purple-500" />Detected glyphs</div>
                <div className="flex flex-wrap gap-2">{analysis.uniqueEmoji.map((emoji) => <span key={emoji} title={analysis.frequency.get(emoji) + " occurrence(s)"} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xl shadow-xs dark:border-slate-700 dark:bg-slate-900">{emoji}<span className="text-[10px] font-bold text-slate-400">{analysis.frequency.get(emoji)}</span></span>)}</div>
              </div>
            )}
          </section>
        </div>
      </StudioCard>

      <StudioCard className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Sparkles className="h-5 w-5" /></div>
          <div><h2 className="font-bold text-slate-900 dark:text-white">Unicode-aware emoji handling</h2><p className="mt-1 max-w-4xl text-sm leading-6 text-slate-600 dark:text-slate-300">A family sequence joined with zero-width joiners, a two-code-point flag, or an emoji with a skin-tone modifier is treated as one visible glyph. The extractor can preserve repeated occurrences, return unique values, sort by frequency, and optionally include counts.</p></div>
        </div>
      </StudioCard>
    </StudioPage>
  );
}
