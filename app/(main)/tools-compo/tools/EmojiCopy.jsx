"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Clock3, Copy, Heart, Plus, RotateCcw, Search, Smile, Sparkles, Star, Trash2, X } from "lucide-react";
import StudioPage from "./StudioPage";
import { SelectField, STUDIO_FIELD, STUDIO_LABEL, StudioCard, StudioStat } from "./StudioUI";
import { EMOJI_CATALOG, EMOJI_GROUPS } from "./emoji-copy/emojiCopyData";
import { EMOJI_NAMES } from "./emoji-copy/emojiCopyNames";

const STORAGE_KEY = "toolstrek_emoji_copy_v1";
const PAGE_SIZE = 180;
const MODIFIER_BASE = /^\p{Emoji_Modifier_Base}$/u;
const MODIFIER = /^\p{Emoji_Modifier}$/u;
const TONE_OPTIONS = [
  { value: "", label: "Default" },
  { value: "🏻", label: "Light" },
  { value: "🏼", label: "Medium-light" },
  { value: "🏽", label: "Medium" },
  { value: "🏾", label: "Medium-dark" },
  { value: "🏿", label: "Dark" },
];
const POPULAR_EMOJIS = [
  "😀", "😂", "🥰", "😍", "😊", "😉", "🤔", "😎", "🥳", "😭", "😅", "🤗", "😴", "😇", "🥹", "🫶", "❤️", "💜", "💙", "💚", "🖤", "💔", "✨", "🔥", "🎉", "👍", "👎", "👏", "🙌", "🙏", "💪", "🤝", "👋", "🤞", "💯", "✅", "❌", "⭐", "🌟", "🚀", "💡", "☕", "🍕", "🍎", "🐶", "🐱", "🌈", "☀️", "🌙", "🎂", "🎁", "🎮", "🎵", "📌", "📱", "💻", "📚", "💰", "🌍", "⚽", "🏆", "🇺🇸", "🇬🇧", "🇮🇳", "🇧🇩", "🇯🇵", "🇫🇷", "🇩🇪", "🇧🇷", "🏳️‍🌈",
];
const CATALOG_GROUP = new Map(EMOJI_CATALOG.map(([emoji, group]) => [emoji, group]));

function codePointLabel(emoji) {
  return Array.from(emoji, (character) => `U+${character.codePointAt(0).toString(16).toUpperCase()}`).join(" ");
}

function nameFor(emoji) {
  if (EMOJI_NAMES[emoji]) return EMOJI_NAMES[emoji];
  const withoutTone = Array.from(emoji).filter((character) => !MODIFIER.test(character)).join("");
  return EMOJI_NAMES[withoutTone] || `Emoji ${codePointLabel(emoji)}`;
}

function withSkinTone(emoji, tone) {
  if (!tone) return emoji;
  const characters = Array.from(emoji).filter((character) => !MODIFIER.test(character));
  let result = "";
  for (let index = 0; index < characters.length; index += 1) {
    const character = characters[index];
    result += character;
    if (MODIFIER_BASE.test(character) && !MODIFIER.test(characters[index + 1] || "")) result += tone;
  }
  return result;
}

async function copyToClipboard(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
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
}

export default function EmojiCopy() {
  const [activeGroup, setActiveGroup] = useState("popular");
  const [query, setQuery] = useState("");
  const [skinTone, setSkinTone] = useState("");
  const [sortBy, setSortBy] = useState("unicode");
  const [tileSize, setTileSize] = useState("comfortable");
  const [favorites, setFavorites] = useState([]);
  const [recent, setRecent] = useState([]);
  const [composer, setComposer] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [hydrated, setHydrated] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      try {
        const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
        if (Array.isArray(saved.favorites)) setFavorites(saved.favorites);
        if (Array.isArray(saved.recent)) setRecent(saved.recent.slice(0, 24));
      } catch {
        // A malformed or unavailable local preference should not block the picker.
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timerId);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ favorites, recent }));
    } catch {
      // Favorites and recent selections remain usable for this visit if storage is blocked.
    }
  }, [favorites, recent, hydrated]);

  const groupCounts = useMemo(() => {
    const counts = Object.fromEntries(EMOJI_GROUPS.map((group) => [group.id, 0]));
    for (const [, group] of EMOJI_CATALOG) counts[group] += 1;
    return counts;
  }, []);

  const filteredEmojis = useMemo(() => {
    let source;
    if (activeGroup === "favorites") {
      const favoriteSet = new Set(favorites);
      source = EMOJI_CATALOG.filter(([emoji]) => favoriteSet.has(emoji));
    } else if (activeGroup === "recent") {
      source = recent.map((emoji) => [emoji, CATALOG_GROUP.get(emoji) || "smileys"]);
    } else if (activeGroup === "popular") {
      source = POPULAR_EMOJIS.map((emoji) => [emoji, CATALOG_GROUP.get(emoji) || "smileys"]);
    } else {
      source = EMOJI_CATALOG.filter(([, group]) => activeGroup === "all" || group === activeGroup);
    }

    const normalizedQuery = query.trim().toLocaleLowerCase();
    let result = source.filter(([emoji, group]) => {
      if (!normalizedQuery) return true;
      const name = nameFor(emoji).toLocaleLowerCase();
      const groupName = EMOJI_GROUPS.find((item) => item.id === group)?.label.toLocaleLowerCase() || "";
      const codePoints = codePointLabel(emoji).toLocaleLowerCase();
      const tonedGlyph = withSkinTone(emoji, skinTone);
      return `${name} ${groupName} ${emoji} ${tonedGlyph} ${codePoints}`.toLocaleLowerCase().includes(normalizedQuery);
    });

    if (sortBy === "name" && activeGroup !== "popular" && activeGroup !== "recent") {
      result = [...result].sort((left, right) => nameFor(left[0]).localeCompare(nameFor(right[0])) || left[0].localeCompare(right[0]));
    }
    return result;
  }, [activeGroup, favorites, recent, query, skinTone, sortBy]);

  const groupTabs = [
    { id: "popular", label: "Popular", count: POPULAR_EMOJIS.length, icon: Sparkles },
    { id: "recent", label: "Recent", count: recent.length, icon: Clock3 },
    { id: "favorites", label: "Favorites", count: favorites.length, icon: Heart },
    { id: "all", label: "All emoji", count: EMOJI_CATALOG.length, icon: Smile },
    ...EMOJI_GROUPS.map((group) => ({ id: group.id, label: group.label, count: groupCounts[group.id], icon: Smile })),
  ];

  const flashStatus = (message) => {
    setStatus(message);
    window.setTimeout(() => setStatus(""), 2200);
  };

  const rememberEmoji = (emoji) => {
    setRecent((previous) => [emoji, ...previous.filter((item) => item !== emoji)].slice(0, 24));
  };

  const handleCopyEmoji = async (emoji) => {
    const selected = withSkinTone(emoji, skinTone);
    try {
      await copyToClipboard(selected);
      rememberEmoji(selected);
      flashStatus(`${nameFor(emoji)} copied`);
    } catch {
      flashStatus("Clipboard access is unavailable. Use your device’s copy permissions.");
    }
  };

  const handleCopyComposer = async () => {
    if (!composer) return;
    try {
      await copyToClipboard(composer);
      flashStatus("Emoji sequence copied");
    } catch {
      flashStatus("Clipboard access is unavailable");
    }
  };

  const toggleFavorite = (emoji) => {
    setFavorites((previous) => previous.includes(emoji) ? previous.filter((item) => item !== emoji) : [...previous, emoji]);
    flashStatus(favorites.includes(emoji) ? "Removed from favorites" : "Added to favorites");
  };

  const addToComposer = (emoji) => {
    const selected = withSkinTone(emoji, skinTone);
    setComposer((previous) => `${previous}${selected}`);
    flashStatus(`${nameFor(emoji)} added to your sequence`);
  };

  const resetPage = () => {
    setActiveGroup("popular");
    setQuery("");
    setSkinTone("");
    setSortBy("unicode");
    setTileSize("comfortable");
    setComposer("");
    setVisibleLimit(PAGE_SIZE);
    setStatus("");
  };

  return (
    <StudioPage
      title="Emoji Copy"
      description="Find and copy emoji from a searchable, bundled Unicode catalog. Browse popular picks or explore full categories, set a preferred skin tone, save favorites, and build a sequence to paste into messages, posts, or documents."
      category="Text"
      href="/tools/emoji-copy"
      icon={Smile}
      badge="Emoji & Unicode Studio"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Bundled emoji" value={EMOJI_CATALOG.length.toLocaleString()} icon={Smile} detail="RGI Unicode catalog" />
        <StudioStat label="Showing" value={filteredEmojis.length.toLocaleString()} icon={Search} detail={activeGroup === "all" ? "Across all categories" : groupTabs.find((group) => group.id === activeGroup)?.label} />
        <StudioStat label="Favorites" value={favorites.length.toLocaleString()} icon={Heart} detail="Saved in this browser" />
        <StudioStat label="Recently copied" value={recent.length.toLocaleString()} icon={Clock3} detail="Stored on this device" />
      </div>

      <StudioCard className="overflow-hidden">
        <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Browse and copy</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Select an emoji to copy it immediately. Use the plus button to add it to a multi-emoji sequence.</p></div>
            <button type="button" onClick={resetPage} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200"><RotateCcw className="h-3.5 w-3.5" />Reset view</button>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div className="grid items-end gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(180px,0.65fr)_minmax(180px,0.65fr)_minmax(160px,0.55fr)]">
            <label className="block"><span className={STUDIO_LABEL}>Search the catalog</span><span className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setVisibleLimit(PAGE_SIZE); }} placeholder="Name, emoji, or Unicode code point…" className={`${STUDIO_FIELD} pl-9 pr-9`} />{query && <button type="button" onClick={() => setQuery("")} aria-label="Clear emoji search" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"><X className="h-4 w-4" /></button>}</span></label>
            <SelectField id="emoji-tone" label="Skin tone" value={skinTone} onChange={setSkinTone} options={TONE_OPTIONS} help="Applied to compatible people and hand emoji when copied." />
            <SelectField id="emoji-sort" label="Sort catalog" value={sortBy} onChange={setSortBy} options={[{ value: "unicode", label: "Unicode order" }, { value: "name", label: "Name A–Z" }]} />
            <SelectField id="emoji-density" label="Tile size" value={tileSize} onChange={setTileSize} options={[{ value: "comfortable", label: "Comfortable" }, { value: "compact", label: "Compact" }]} />
          </div>

          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2" role="group" aria-label="Emoji categories">
            {groupTabs.map((tab) => {
              const Icon = tab.icon;
              return <button key={tab.id} type="button" aria-pressed={activeGroup === tab.id} onClick={() => { setActiveGroup(tab.id); setVisibleLimit(PAGE_SIZE); }} className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${activeGroup === tab.id ? "border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/30 dark:text-purple-200" : "border-slate-200 bg-white text-slate-600 hover:border-purple-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}><Icon className="h-3.5 w-3.5" />{tab.label}<span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] tabular-nums text-slate-500 dark:bg-slate-800 dark:text-slate-400">{tab.count.toLocaleString()}</span></button>;
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">{filteredEmojis.length ? `Showing ${Math.min(visibleLimit, filteredEmojis.length).toLocaleString()} of ${filteredEmojis.length.toLocaleString()}` : "No emoji match this search"}{query && <> for <span className="font-semibold text-slate-700 dark:text-slate-200">“{query}”</span></>}</div>
            {status && <span role="status" aria-live="polite" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"><Check className="h-3.5 w-3.5" />{status}</span>}
          </div>

          {filteredEmojis.length ? (
            <div className={`grid gap-2 ${tileSize === "compact" ? "grid-cols-5 sm:grid-cols-8 md:grid-cols-10 xl:grid-cols-12" : "grid-cols-4 sm:grid-cols-7 md:grid-cols-9 xl:grid-cols-12"}`}>
              {filteredEmojis.slice(0, visibleLimit).map(([emoji], index) => {
                const displayEmoji = withSkinTone(emoji, skinTone);
                const name = nameFor(emoji);
                const isFavorite = favorites.includes(emoji);
                return (
                  <div key={`${emoji}-${index}`} className={`group relative flex min-w-0 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white transition hover:border-purple-300 hover:bg-purple-50/50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-purple-700 dark:hover:bg-purple-950/20 ${tileSize === "compact" ? "min-h-[76px] p-1.5" : "min-h-[94px] p-2"}`}>
                    <div className="absolute right-1 top-1 flex items-center gap-0.5">
                      <button type="button" onClick={() => addToComposer(emoji)} aria-label={`Add ${name} to sequence`} title="Add to sequence" className="rounded-md p-1 text-slate-400 transition hover:bg-white hover:text-purple-700 dark:hover:bg-slate-800 dark:hover:text-purple-300"><Plus className="h-3 w-3" /></button>
                      <button type="button" onClick={() => toggleFavorite(emoji)} aria-label={`${isFavorite ? "Remove" : "Add"} ${name} ${isFavorite ? "from" : "to"} favorites`} title={isFavorite ? "Remove favorite" : "Add favorite"} className={`rounded-md p-1 transition ${isFavorite ? "text-amber-500" : "text-slate-300 hover:bg-white hover:text-amber-500 dark:hover:bg-slate-800"}`}><Star className="h-3 w-3" fill={isFavorite ? "currentColor" : "none"} /></button>
                    </div>
                    <button type="button" onClick={() => handleCopyEmoji(emoji)} title={`${name} · click to copy`} aria-label={`Copy ${name} ${displayEmoji}`} className="flex min-h-9 w-full items-center justify-center rounded-lg pt-2 text-3xl leading-none outline-none focus-visible:ring-2 focus-visible:ring-purple-500 sm:text-4xl">{displayEmoji}</button>
                    <span className="mt-1 max-w-full truncate px-0.5 text-center text-[9px] font-medium text-slate-500 dark:text-slate-400" title={name}>{name}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center dark:border-slate-700"><Smile className="mx-auto h-8 w-8 text-slate-300" /><h3 className="mt-3 text-sm font-bold text-slate-800 dark:text-white">Nothing to show yet</h3><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Try a different search or choose another category. Favorites appear here after you star an emoji.</p><button type="button" onClick={() => { setQuery(""); setActiveGroup("all"); }} className="mt-3 text-xs font-bold text-purple-700 hover:text-purple-900 dark:text-purple-300">Browse all emoji</button></div>
          )}

          {visibleLimit < filteredEmojis.length && <div className="text-center"><button type="button" onClick={() => setVisibleLimit((value) => value + PAGE_SIZE)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200">Load {Math.min(PAGE_SIZE, filteredEmojis.length - visibleLimit).toLocaleString()} more emoji</button></div>}
        </div>
      </StudioCard>

      <StudioCard className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Build an emoji sequence</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Add emoji with the plus button, arrange or edit them here, then copy the whole sequence at once.</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setComposer("")} disabled={!composer} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-rose-300 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"><Trash2 className="h-3.5 w-3.5" />Clear sequence</button><button type="button" onClick={handleCopyComposer} disabled={!composer} className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-purple-600"><Copy className="h-3.5 w-3.5" />Copy sequence</button></div></div>
        <textarea value={composer} onChange={(event) => setComposer(event.target.value.slice(0, 2000))} maxLength={2000} aria-label="Emoji sequence composer" placeholder="Choose emoji with the + button or type/paste your own sequence…" className={`${STUDIO_FIELD} mt-4 min-h-24 resize-y text-2xl leading-10`} />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400"><span>{Array.from(composer).length.toLocaleString()} Unicode code points · {composer.length.toLocaleString()} UTF-16 units</span><span>Favorites and recent picks stay on this device.</span></div>
      </StudioCard>

      <StudioCard className="p-5 sm:p-6">
        <div className="flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Sparkles className="h-5 w-5" /></div><div><h2 className="font-bold text-slate-900 dark:text-white">Unicode-aware catalog</h2><p className="mt-1 max-w-4xl text-sm leading-6 text-slate-600 dark:text-slate-300">The bundled catalog includes 3,521 fully-qualified RGI emoji sequences across nine groups, including flags and multi-person ZWJ emoji. Search works offline; skin-tone modifiers are applied to compatible people and hand glyphs when copying. Emoji rendering can vary slightly between operating systems and apps.</p></div></div>
      </StudioCard>
    </StudioPage>
  );
}
