"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlignCenter,
  Check,
  Code2,
  Copy,
  Download,
  Grid2X2,
  Layers3,
  Monitor,
  Palette,
  Plus,
  RotateCcw,
  Rows3,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
} from "lucide-react";
import StudioPage from "./StudioPage";
import { StudioCard, StudioStat, STUDIO_FIELD, STUDIO_LABEL } from "./StudioUI";

const MAX_ITEMS = 100;
const DEFAULT_SETTINGS = {
  columnsCount: 5,
  rowsCount: 5,
  columnsTemplate: "repeat(5, minmax(0, 1fr))",
  rowsTemplate: "repeat(5, minmax(88px, auto))",
  autoColumns: "minmax(140px, 1fr)",
  autoRows: "minmax(88px, auto)",
  flow: "row",
  columnGap: "8",
  rowGap: "8",
  gapUnit: "px",
  containerMinHeight: "420",
  alignItems: "stretch",
  justifyItems: "stretch",
  alignContent: "start",
  justifyContent: "start",
  itemCount: 1,
  itemMinHeight: "72",
  itemPadding: "12",
  itemRadius: "14",
  itemBorderWidth: "1",
  canvasColor: "#f8fafc",
  itemColor: "#ffffff",
  featuredColor: "#f5f3ff",
  textColor: "#312e81",
  borderColor: "#ddd6fe",
  shadow: "soft",
  featureFirst: false,
  tabletEnabled: true,
  tabletBreakpoint: "1024",
  tabletColumns: "repeat(3, minmax(0, 1fr))",
  mobileEnabled: true,
  mobileBreakpoint: "640",
  mobileColumns: "1fr",
};

const PANEL_TABS = [
  { id: "tracks", label: "Grid tracks", icon: Grid2X2 },
  { id: "spacing", label: "Spacing & alignment", icon: AlignCenter },
  { id: "items", label: "Items & styling", icon: Layers3 },
  { id: "responsive", label: "Responsive", icon: Smartphone },
];

const OUTPUT_FORMATS = [
  { id: "css", label: "CSS" },
  { id: "tailwind", label: "Tailwind + JSX" },
  { id: "bootstrap", label: "Bootstrap 5" },
  { id: "scss", label: "SCSS" },
];

const PRESETS = [
  {
    id: "cards",
    label: "Responsive cards",
    description: "Balanced cards that stack cleanly",
    columnsCount: 3,
    rowsCount: 2,
    itemCount: 6,
    columnGap: "16",
    rowGap: "16",
    featured: false,
    firstItemSpan: false,
  },
  {
    id: "gallery",
    label: "Gallery grid",
    description: "A compact, even image layout",
    columnsCount: 4,
    rowsCount: 2,
    itemCount: 8,
    columnGap: "12",
    rowGap: "12",
    featured: false,
    firstItemSpan: false,
  },
  {
    id: "dashboard",
    label: "Dashboard",
    description: "Feature panel with supporting widgets",
    columnsCount: 4,
    rowsCount: 3,
    itemCount: 7,
    columnGap: "16",
    rowGap: "16",
    featured: true,
    firstItemSpan: true,
  },
  {
    id: "editorial",
    label: "Editorial split",
    description: "Unequal content with a feature tile",
    columnsCount: 2,
    rowsCount: 3,
    itemCount: 5,
    columnGap: "20",
    rowGap: "20",
    featured: true,
    firstItemSpan: true,
  },
  {
    id: "split",
    label: "Two-column split",
    description: "Flexible content and sidebar areas",
    columnsCount: 2,
    rowsCount: 2,
    itemCount: 4,
    columnGap: "24",
    rowGap: "16",
    featured: false,
    firstItemSpan: false,
  },
];

const FLOW_OPTIONS = [
  { value: "row", label: "Row" },
  { value: "column", label: "Column" },
  { value: "row dense", label: "Row · dense" },
  { value: "column dense", label: "Column · dense" },
];
const ALIGN_OPTIONS = [
  { value: "stretch", label: "Stretch" },
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
];
const CONTENT_OPTIONS = [
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
  { value: "stretch", label: "Stretch" },
  { value: "space-between", label: "Space between" },
  { value: "space-around", label: "Space around" },
  { value: "space-evenly", label: "Space evenly" },
];

const SHADOWS = {
  none: "none",
  soft: "0 4px 14px rgb(15 23 42 / 0.06)",
  elevated: "0 12px 28px rgb(15 23 42 / 0.12)",
};

function clamp(value, min, max) {
  const number = Number(value);
  return Math.max(min, Math.min(max, Number.isFinite(number) ? number : min));
}

function countTrackList(value, fallback) {
  const source = String(value || "").trim();
  const repeatCount = source.match(/^repeat\(\s*(\d+)\s*,/i);
  if (repeatCount) return clamp(repeatCount[1], 1, 12);
  if (/^repeat\(\s*(auto-fit|auto-fill)\s*,/i.test(source)) return fallback;

  let depth = 0;
  let quote = "";
  let token = "";
  const tracks = [];
  for (const character of source) {
    if (quote) {
      token += character;
      if (character === quote) quote = "";
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      token += character;
    } else if (character === "(") {
      depth += 1;
      token += character;
    } else if (character === ")") {
      depth = Math.max(0, depth - 1);
      token += character;
    } else if (/\s/.test(character) && depth === 0) {
      if (token.trim()) tracks.push(token.trim());
      token = "";
    } else {
      token += character;
    }
  }
  if (token.trim()) tracks.push(token.trim());
  return clamp(tracks.length || fallback, 1, 12);
}

function cellIsOccupied(items, row, column, exceptId) {
  return items.some((item) => {
    if (item.id === exceptId) return false;
    return row >= item.row && row < item.row + item.rowSpan
      && column >= item.column && column < item.column + item.columnSpan;
  });
}

function areaIsAvailable(items, candidate, columnsCount, rowsCount, exceptId) {
  if (candidate.column < 1 || candidate.row < 1) return false;
  if (candidate.column + candidate.columnSpan - 1 > columnsCount) return false;
  if (candidate.row + candidate.rowSpan - 1 > rowsCount) return false;
  for (let row = candidate.row; row < candidate.row + candidate.rowSpan; row += 1) {
    for (let column = candidate.column; column < candidate.column + candidate.columnSpan; column += 1) {
      if (cellIsOccupied(items, row, column, exceptId)) return false;
    }
  }
  return true;
}

function firstAvailableArea(items, columnsCount, rowsCount, preferredSpan = 1) {
  const span = Math.min(preferredSpan, columnsCount);
  for (let row = 1; row <= rowsCount; row += 1) {
    for (let column = 1; column <= columnsCount - span + 1; column += 1) {
      const candidate = { row, column, rowSpan: 1, columnSpan: span };
      if (areaIsAvailable(items, candidate, columnsCount, rowsCount)) return candidate;
    }
  }
  if (span > 1) return firstAvailableArea(items, columnsCount, rowsCount, 1);
  return null;
}

function normalizeItems(items, columnsCount, rowsCount) {
  const normalized = [];
  for (const item of items) {
    const columnSpan = clamp(item.columnSpan, 1, columnsCount);
    const rowSpan = clamp(item.rowSpan, 1, rowsCount);
    const candidate = {
      ...item,
      column: clamp(item.column, 1, columnsCount - columnSpan + 1),
      row: clamp(item.row, 1, rowsCount - rowSpan + 1),
      columnSpan,
      rowSpan,
    };
    if (areaIsAvailable(normalized, candidate, columnsCount, rowsCount)) {
      normalized.push(candidate);
      continue;
    }
    const openArea = firstAvailableArea(normalized, columnsCount, rowsCount, columnSpan);
    if (openArea) normalized.push({ ...candidate, ...openArea });
  }
  return normalized;
}

function createGridItems(count, columnsCount, rowsCount, firstItemSpan = false) {
  const items = [];
  const total = clamp(count, 1, columnsCount * rowsCount);
  for (let index = 0; index < total; index += 1) {
    const area = firstAvailableArea(items, columnsCount, rowsCount, index === 0 && firstItemSpan ? 2 : 1);
    if (!area) break;
    items.push({ id: index + 1, ...area });
  }
  return items;
}

function cssGap(value, unit) {
  return `${clamp(value, 0, 240)}${unit}`;
}

function itemBaseDeclarations(settings) {
  return [
    `  min-height: ${clamp(settings.itemMinHeight, 48, 480)}px;`,
    `  padding: ${clamp(settings.itemPadding, 0, 96)}px;`,
    `  border: ${clamp(settings.itemBorderWidth, 0, 12)}px solid ${settings.borderColor};`,
    `  border-radius: ${clamp(settings.itemRadius, 0, 64)}px;`,
    `  background: ${settings.itemColor};`,
    `  color: ${settings.textColor};`,
    `  box-shadow: ${SHADOWS[settings.shadow] || SHADOWS.none};`,
  ].join("\n");
}

function itemPlacementDeclarations(items, settings) {
  return items.map((item, index) => [
    `.grid-studio__item--${item.id} {`,
    `  grid-column: ${item.column} / span ${item.columnSpan};`,
    `  grid-row: ${item.row} / span ${item.rowSpan};`,
    settings.featureFirst && index === 0 ? `  background: ${settings.featuredColor};` : "",
    "}",
  ].filter(Boolean).join("\n")).join("\n\n");
}

function responsiveRules(settings) {
  const rules = [];
  if (settings.tabletEnabled) {
    rules.push(`@media (max-width: ${clamp(settings.tabletBreakpoint, 769, 1600)}px) {\n  .grid-studio {\n    grid-template-columns: ${settings.tabletColumns || "repeat(2, minmax(0, 1fr))"};\n    grid-template-rows: auto;\n  }\n  .grid-studio__item {\n    grid-area: auto;\n  }\n}`);
  }
  if (settings.mobileEnabled) {
    rules.push(`@media (max-width: ${clamp(settings.mobileBreakpoint, 320, 768)}px) {\n  .grid-studio {\n    grid-template-columns: ${settings.mobileColumns || "1fr"};\n    grid-template-rows: auto;\n  }\n  .grid-studio__item {\n    grid-area: auto;\n  }\n}`);
  }
  return rules.join("\n\n");
}

function cssStylesheet(settings, items) {
  return [
    `.grid-studio {\n  display: grid;\n  grid-template-columns: ${settings.columnsTemplate};\n  grid-template-rows: ${settings.rowsTemplate};\n  grid-auto-columns: ${settings.autoColumns || "auto"};\n  grid-auto-rows: ${settings.autoRows || "auto"};\n  grid-auto-flow: ${settings.flow};\n  column-gap: ${cssGap(settings.columnGap, settings.gapUnit)};\n  row-gap: ${cssGap(settings.rowGap, settings.gapUnit)};\n  align-items: ${settings.alignItems};\n  justify-items: ${settings.justifyItems};\n  align-content: ${settings.alignContent};\n  justify-content: ${settings.justifyContent};\n  min-height: ${clamp(settings.containerMinHeight, 0, 1600)}px;\n  background: ${settings.canvasColor};\n}`,
    `.grid-studio__item {\n${itemBaseDeclarations(settings)}\n}`,
    itemPlacementDeclarations(items, settings),
    responsiveRules(settings),
  ].filter(Boolean).join("\n\n");
}

function markupForItems(items, jsx = false, bootstrap = false) {
  const classAttribute = jsx ? "className" : "class";
  const outerClass = bootstrap ? "d-grid grid-studio" : "grid-studio";
  const children = items.map((item) => `  <div ${classAttribute}="grid-studio__item grid-studio__item--${item.id}">${item.id}</div>`).join("\n");
  return `<div ${classAttribute}="${outerClass}">\n${children}\n</div>`;
}

function scssStylesheet(settings, items) {
  return cssStylesheet(settings, items);
}

function buildOutputs(settings, items, format) {
  const markup = markupForItems(items, format === "tailwind", format === "bootstrap");
  if (format === "tailwind") {
    return {
      markup,
      styles: `@layer components {\n${cssStylesheet(settings, items)}\n}`,
      markupLanguage: "jsx",
      styleLanguage: "css",
    };
  }
  return {
    markup,
    styles: format === "scss" ? scssStylesheet(settings, items) : cssStylesheet(settings, items),
    markupLanguage: "html",
    styleLanguage: format === "scss" ? "scss" : "css",
  };
}

function standaloneHtml(settings, items) {
  return [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    "  <title>CSS Grid Layout</title>",
    `  <style>\n${cssStylesheet(settings, items)}\n    body { margin: 0; padding: 24px; font-family: system-ui, sans-serif; }\n  </style>`,
    "</head>",
    "<body>",
    markupForItems(items),
    "</body>",
    "</html>",
  ].join("\n");
}

function parseComputedTracks(value, expectedCount, totalSize, gap) {
  const tracks = String(value || "").match(/-?\d+(?:\.\d+)?px/g)?.map((entry) => Number.parseFloat(entry)) || [];
  if (tracks.length === expectedCount && tracks.every(Number.isFinite)) return tracks;
  const estimated = Math.max(1, (totalSize - gap * (expectedCount - 1)) / expectedCount);
  return Array.from({ length: expectedCount }, () => estimated);
}

function trackAtPoint(offset, tracks, gap) {
  let cursor = 0;
  for (let index = 0; index < tracks.length; index += 1) {
    if (offset <= cursor + tracks[index] + gap / 2) return index + 1;
    cursor += tracks[index] + gap;
  }
  return tracks.length;
}

function getCellAtPoint(grid, clientX, clientY, columnsCount, rowsCount) {
  if (!grid) return null;
  const rect = grid.getBoundingClientRect();
  const style = window.getComputedStyle(grid);
  const borderLeft = Number.parseFloat(style.borderLeftWidth) || 0;
  const borderTop = Number.parseFloat(style.borderTopWidth) || 0;
  const paddingLeft = Number.parseFloat(style.paddingLeft) || 0;
  const paddingTop = Number.parseFloat(style.paddingTop) || 0;
  const columnGap = Number.parseFloat(style.columnGap) || 0;
  const rowGap = Number.parseFloat(style.rowGap) || 0;
  const contentWidth = rect.width - borderLeft - paddingLeft * 2;
  const contentHeight = rect.height - borderTop - paddingTop * 2;
  const columns = parseComputedTracks(style.gridTemplateColumns, columnsCount, contentWidth, columnGap);
  const rows = parseComputedTracks(style.gridTemplateRows, rowsCount, contentHeight, rowGap);
  const left = rect.left + borderLeft + paddingLeft;
  const top = rect.top + borderTop + paddingTop;
  return {
    column: clamp(trackAtPoint(clientX - left, columns, columnGap), 1, columnsCount),
    row: clamp(trackAtPoint(clientY - top, rows, rowGap), 1, rowsCount),
  };
}

function Field({ label, htmlFor, help, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={STUDIO_LABEL}>{label}</label>
      {children}
      {help && <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{help}</p>}
    </div>
  );
}

function NumberInput({ id, label, value, onChange, min = "0", max, unit, help, ...props }) {
  return (
    <Field label={label} htmlFor={id} help={help}>
      <div className="relative">
        <input id={id} type="number" min={min} max={max} value={value} onChange={(event) => onChange(event.target.value)} className={`${STUDIO_FIELD} ${unit ? "pr-12" : ""}`} {...props} />
        {unit && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-slate-400">{unit}</span>}
      </div>
    </Field>
  );
}

function TextInput({ id, label, value, onChange, placeholder, help, ...props }) {
  return (
    <Field label={label} htmlFor={id} help={help}>
      <input id={id} type="text" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={STUDIO_FIELD} spellCheck="false" {...props} />
    </Field>
  );
}

function SelectInput({ id, label, value, onChange, options, help }) {
  return (
    <Field label={label} htmlFor={id} help={help}>
      <select id={id} className={STUDIO_FIELD} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </Field>
  );
}

function ColorInput({ id, label, value, onChange }) {
  return (
    <Field label={label} htmlFor={id}>
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-950">
        <input id={id} type="color" value={value} onChange={(event) => onChange(event.target.value)} className="h-9 w-11 cursor-pointer rounded-lg border-0 bg-transparent" />
        <span className="font-mono text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">{value}</span>
      </div>
    </Field>
  );
}

export default function CssGridGenerator() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [gridItems, setGridItems] = useState([{ id: 1, row: 1, column: 1, rowSpan: 1, columnSpan: 1 }]);
  const [nextItemId, setNextItemId] = useState(2);
  const [activePanel, setActivePanel] = useState("tracks");
  const [activeFormat, setActiveFormat] = useState("css");
  const [viewport, setViewport] = useState("desktop");
  const [activePreset, setActivePreset] = useState(null);
  const [copyMessage, setCopyMessage] = useState("");
  const gridRef = useRef(null);
  const dragRef = useRef(null);
  const isEditing = viewport === "desktop";

  const generated = useMemo(() => buildOutputs(settings, gridItems, activeFormat), [settings, gridItems, activeFormat]);
  const desktopStyle = useMemo(() => ({
    display: "grid",
    gridTemplateColumns: settings.columnsTemplate,
    gridTemplateRows: settings.rowsTemplate,
    gridAutoColumns: settings.autoColumns || "auto",
    gridAutoRows: settings.autoRows || "auto",
    gridAutoFlow: settings.flow,
    columnGap: cssGap(settings.columnGap, settings.gapUnit),
    rowGap: cssGap(settings.rowGap, settings.gapUnit),
    alignItems: settings.alignItems,
    justifyItems: settings.justifyItems,
    alignContent: settings.alignContent,
    justifyContent: settings.justifyContent,
    minHeight: `${clamp(settings.containerMinHeight, 0, 1600)}px`,
    background: settings.canvasColor,
  }), [settings]);
  const previewStyle = useMemo(() => {
    if (viewport === "desktop") return desktopStyle;
    const columns = viewport === "tablet"
      ? settings.tabletEnabled ? settings.tabletColumns : settings.columnsTemplate
      : settings.mobileEnabled ? settings.mobileColumns : settings.columnsTemplate;
    return {
      ...desktopStyle,
      gridTemplateColumns: columns || "1fr",
      gridTemplateRows: "auto",
      gridAutoFlow: "row",
    };
  }, [desktopStyle, settings, viewport]);

  const update = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
    setActivePreset(null);
  };

  const updateGap = (value) => {
    setSettings((current) => ({ ...current, columnGap: value, rowGap: value }));
    setActivePreset(null);
  };

  const updateDimension = (dimension, rawValue) => {
    const isColumns = dimension === "columnsCount";
    const nextCount = Math.round(clamp(rawValue, 1, 12));
    const columnsCount = isColumns ? nextCount : settings.columnsCount;
    const rowsCount = isColumns ? settings.rowsCount : nextCount;
    const normalized = normalizeItems(gridItems, columnsCount, rowsCount);
    const updatedTracks = isColumns
      ? { columnsCount, columnsTemplate: `repeat(${columnsCount}, minmax(0, 1fr))` }
      : { rowsCount, rowsTemplate: `repeat(${rowsCount}, minmax(88px, auto))` };
    setSettings((current) => ({ ...current, ...updatedTracks, itemCount: normalized.length }));
    setGridItems(normalized);
    setActivePreset(null);
    if (normalized.length < gridItems.length) setCopyMessage(`The grid now fits ${normalized.length} item${normalized.length === 1 ? "" : "s"}; extra items were removed.`);
  };

  const updateTrackTemplate = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
    setActivePreset(null);
  };

  const commitTrackTemplate = (key) => {
    const isColumns = key === "columnsTemplate";
    const countKey = isColumns ? "columnsCount" : "rowsCount";
    const nextCount = countTrackList(settings[key], settings[countKey]);
    const columnsCount = isColumns ? nextCount : settings.columnsCount;
    const rowsCount = isColumns ? settings.rowsCount : nextCount;
    const normalized = normalizeItems(gridItems, columnsCount, rowsCount);
    setSettings((current) => ({ ...current, [countKey]: nextCount, itemCount: normalized.length }));
    setGridItems(normalized);
  };

  const setItemCount = (rawValue) => {
    const wanted = Math.round(clamp(rawValue, 1, Math.min(MAX_ITEMS, settings.columnsCount * settings.rowsCount)));
    if (wanted < gridItems.length) {
      const shortened = gridItems.slice(0, wanted);
      setGridItems(shortened);
      setSettings((current) => ({ ...current, itemCount: shortened.length }));
      setActivePreset(null);
      return;
    }
    if (wanted > gridItems.length) {
      const expanded = [...gridItems];
      let id = nextItemId;
      while (expanded.length < wanted) {
        const area = firstAvailableArea(expanded, settings.columnsCount, settings.rowsCount);
        if (!area) break;
        expanded.push({ id, ...area });
        id += 1;
      }
      setGridItems(expanded);
      setSettings((current) => ({ ...current, itemCount: expanded.length }));
      setNextItemId(id);
      setActivePreset(null);
    }
  };

  const applyPreset = (preset) => {
    const columnsTemplate = `repeat(${preset.columnsCount}, minmax(0, 1fr))`;
    const rowsTemplate = `repeat(${preset.rowsCount}, minmax(88px, auto))`;
    const items = createGridItems(preset.itemCount, preset.columnsCount, preset.rowsCount, preset.firstItemSpan);
    setSettings((current) => ({
      ...current,
      columnsCount: preset.columnsCount,
      rowsCount: preset.rowsCount,
      columnsTemplate,
      rowsTemplate,
      columnGap: preset.columnGap,
      rowGap: preset.rowGap,
      featureFirst: preset.featured,
      itemCount: items.length,
    }));
    setGridItems(items);
    setNextItemId(Math.max(0, ...items.map((item) => item.id)) + 1);
    setActivePreset(preset.id);
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    setGridItems([{ id: 1, row: 1, column: 1, rowSpan: 1, columnSpan: 1 }]);
    setNextItemId(2);
    setActivePreset(null);
    setCopyMessage("Grid reset to 5 columns, 5 rows, and 8px gaps.");
    window.setTimeout(() => setCopyMessage(""), 2400);
  };

  const addGridItem = (row, column) => {
    if (gridItems.length >= MAX_ITEMS || cellIsOccupied(gridItems, row, column)) return;
    const item = { id: nextItemId, row, column, rowSpan: 1, columnSpan: 1 };
    setGridItems((current) => [...current, item]);
    setSettings((current) => ({ ...current, itemCount: current.itemCount + 1 }));
    setNextItemId((current) => current + 1);
    setActivePreset(null);
  };

  const removeGridItem = (id) => {
    const next = gridItems.filter((item) => item.id !== id);
    setGridItems(next);
    setSettings((current) => ({ ...current, itemCount: next.length }));
    setActivePreset(null);
  };

  const beginPointerAction = (event, item, mode) => {
    if (!isEditing) return;
    if (mode === "move" && event.target instanceof Element && event.target.closest("button")) return;
    const cell = getCellAtPoint(gridRef.current, event.clientX, event.clientY, settings.columnsCount, settings.rowsCount);
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      id: item.id,
      mode,
      initialRow: item.row,
      initialColumn: item.column,
      rowSpan: item.rowSpan,
      columnSpan: item.columnSpan,
      pointerRowOffset: mode === "move" && cell ? cell.row - item.row : 0,
      pointerColumnOffset: mode === "move" && cell ? cell.column - item.column : 0,
    };
  };

  useEffect(() => {
    const handlePointerMove = (event) => {
      const action = dragRef.current;
      if (!action || !gridRef.current) return;
      const cell = getCellAtPoint(gridRef.current, event.clientX, event.clientY, settings.columnsCount, settings.rowsCount);
      if (!cell) return;
      const candidate = action.mode === "resize"
        ? {
            id: action.id,
            row: action.initialRow,
            column: action.initialColumn,
            rowSpan: Math.max(1, cell.row - action.initialRow + 1),
            columnSpan: Math.max(1, cell.column - action.initialColumn + 1),
          }
        : {
            id: action.id,
            row: cell.row - action.pointerRowOffset,
            column: cell.column - action.pointerColumnOffset,
            rowSpan: action.rowSpan,
            columnSpan: action.columnSpan,
          };
      setGridItems((current) => {
        const withoutMovingItem = current.filter((item) => item.id !== action.id);
        if (!areaIsAvailable(withoutMovingItem, candidate, settings.columnsCount, settings.rowsCount)) return current;
        const currentItem = current.find((item) => item.id === action.id);
        if (currentItem && currentItem.row === candidate.row && currentItem.column === candidate.column && currentItem.rowSpan === candidate.rowSpan && currentItem.columnSpan === candidate.columnSpan) return current;
        return current.map((item) => item.id === action.id ? candidate : item);
      });
      setActivePreset(null);
    };
    const stopPointerAction = () => { dragRef.current = null; };
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", stopPointerAction);
    window.addEventListener("pointercancel", stopPointerAction);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", stopPointerAction);
      window.removeEventListener("pointercancel", stopPointerAction);
    };
  }, [settings.columnsCount, settings.rowsCount]);

  const moveItemByKeyboard = (event, item) => {
    if (event.target instanceof Element && event.target.closest("button")) return;
    const direction = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!direction) return;
    event.preventDefault();
    const candidate = { ...item, row: item.row + direction[0], column: item.column + direction[1] };
    setGridItems((current) => {
      const rest = current.filter((entry) => entry.id !== item.id);
      return areaIsAvailable(rest, candidate, settings.columnsCount, settings.rowsCount)
        ? current.map((entry) => entry.id === item.id ? candidate : entry)
        : current;
    });
    setActivePreset(null);
  };

  const resizeItemByKeyboard = (event, item) => {
    const delta = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();
    const candidate = { ...item, rowSpan: item.rowSpan + delta[0], columnSpan: item.columnSpan + delta[1] };
    setGridItems((current) => {
      const rest = current.filter((entry) => entry.id !== item.id);
      return areaIsAvailable(rest, candidate, settings.columnsCount, settings.rowsCount)
        ? current.map((entry) => entry.id === item.id ? candidate : entry)
        : current;
    });
    setActivePreset(null);
  };

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage(`${label} copied.`);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      setCopyMessage(copied ? `${label} copied.` : "Clipboard access is unavailable in this browser.");
    }
    window.setTimeout(() => setCopyMessage(""), 2400);
  };

  const downloadText = (filename, text) => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const previewColumns = viewport === "desktop"
    ? settings.columnsTemplate
    : viewport === "tablet"
      ? settings.tabletEnabled ? settings.tabletColumns : settings.columnsTemplate
      : settings.mobileEnabled ? settings.mobileColumns : settings.columnsTemplate;
  const previewWidth = viewport === "desktop" ? "100%" : viewport === "tablet" ? "680px" : "360px";
  const firstOpenCell = (() => {
    for (let row = 1; row <= settings.rowsCount; row += 1) {
      for (let column = 1; column <= settings.columnsCount; column += 1) {
        if (!cellIsOccupied(gridItems, row, column)) return { row, column };
      }
    }
    return null;
  })();

  return (
    <StudioPage
      title="CSS Grid Generator"
      description="Build a CSS Grid visually: set rows, columns, and gaps, add items in the canvas, drag to reposition, resize to span tracks, then copy clean code for your stack."
      category="Developer"
      href="/tools/css-grid-generator"
      icon={Grid2X2}
      badge="Drag & Drop Layout Studio"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Grid columns" value={settings.columnsCount} icon={Grid2X2} />
        <StudioStat label="Grid rows" value={settings.rowsCount} icon={Rows3} />
        <StudioStat label="Placed items" value={`${gridItems.length} / ${Math.min(MAX_ITEMS, settings.columnsCount * settings.rowsCount)}`} icon={Layers3} />
        <StudioStat label="Output format" value={OUTPUT_FORMATS.find((format) => format.id === activeFormat)?.label || "CSS"} icon={Code2} />
      </div>

      <StudioCard className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
          <div><h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><Grid2X2 className="h-5 w-5 text-purple-600" />Interactive grid canvas</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Click an empty track to add an item. Drag items to place them; resize from the bottom-right corner.</p></div>
          <div role="group" aria-label="Preview width" className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {[{ id: "desktop", label: "Desktop", icon: Monitor }, { id: "tablet", label: "Tablet", icon: Tablet }, { id: "mobile", label: "Mobile", icon: Smartphone }].map((item) => { const Icon = item.icon; return <button key={item.id} type="button" onClick={() => setViewport(item.id)} aria-pressed={viewport === item.id} className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${viewport === item.id ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500 dark:text-slate-400"}`}><Icon className="h-3.5 w-3.5" /><span className="hidden sm:inline">{item.label}</span></button>; })}
          </div>
        </div>
        <div className="p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400"><span>{viewport === "desktop" ? `${settings.columnsCount} columns · ${settings.rowsCount} rows · ${settings.columnGap}${settings.gapUnit} gap` : `${viewport[0].toUpperCase()}${viewport.slice(1)} responsive preview · ${previewColumns}`}</span><span className="font-mono">{gridItems.length} placed</span></div>
          {!isEditing && <p className="mb-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">Responsive preview reflows placed items automatically. Switch to desktop to add, move, or resize cells.</p>}
          <div className="mx-auto w-full overflow-x-auto rounded-2xl border border-slate-200 p-2 dark:border-slate-700 sm:p-3" style={{ maxWidth: previewWidth }}>
            <div ref={gridRef} aria-label={`${settings.columnsCount} columns by ${settings.rowsCount} rows CSS Grid editor`} className={`relative min-w-0 rounded-xl transition-all ${isEditing ? "select-none" : ""}`} style={previewStyle}>
              {isEditing && Array.from({ length: settings.rowsCount * settings.columnsCount }, (_, index) => {
                const row = Math.floor(index / settings.columnsCount) + 1;
                const column = (index % settings.columnsCount) + 1;
                const occupied = cellIsOccupied(gridItems, row, column);
                return <button key={`cell-${row}-${column}`} type="button" disabled={occupied || gridItems.length >= MAX_ITEMS} onClick={() => addGridItem(row, column)} aria-label={occupied ? `Row ${row}, column ${column} is occupied` : `Add grid item at row ${row}, column ${column}`} className={`relative z-0 flex min-h-16 items-center justify-center border border-dashed text-sm transition sm:min-h-20 ${occupied ? "pointer-events-none border-transparent bg-transparent opacity-0" : "rounded-xl border-slate-300/80 bg-white/55 text-slate-400 hover:border-purple-400 hover:bg-purple-50 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-500 dark:hover:bg-purple-950/30 dark:hover:text-purple-300"}`} style={{ gridColumn: `${column} / span 1`, gridRow: `${row} / span 1` }}><span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-current/20"><Plus className="h-4 w-4" /></span></button>;
              })}
              {gridItems.map((item, index) => {
                const featured = settings.featureFirst && index === 0;
                const column = isEditing ? item.column : "auto";
                const row = isEditing ? item.row : "auto";
                const columnSpan = isEditing ? item.columnSpan : 1;
                const rowSpan = isEditing ? item.rowSpan : 1;
                return <div key={item.id} role="group" tabIndex={isEditing ? 0 : -1} aria-label={`Grid item ${item.id}, row ${item.row}, column ${item.column}, spans ${item.rowSpan} rows and ${item.columnSpan} columns`} onKeyDown={(event) => isEditing && moveItemByKeyboard(event, item)} onPointerDown={(event) => beginPointerAction(event, item, "move")} className={`group relative z-10 flex min-w-0 flex-col justify-between overflow-hidden border text-left transition-shadow ${isEditing ? "cursor-grab touch-none active:cursor-grabbing" : ""}`} style={{ gridColumn: isEditing ? `${column} / span ${columnSpan}` : "auto / span 1", gridRow: isEditing ? `${row} / span ${rowSpan}` : "auto / span 1", minHeight: `${clamp(settings.itemMinHeight, 48, 480)}px`, padding: `${clamp(settings.itemPadding, 0, 96)}px`, borderWidth: `${clamp(settings.itemBorderWidth, 0, 12)}px`, borderStyle: "solid", borderColor: settings.borderColor, borderRadius: `${clamp(settings.itemRadius, 0, 64)}px`, background: featured ? settings.featuredColor : settings.itemColor, color: settings.textColor, boxShadow: SHADOWS[settings.shadow], touchAction: "none" }}>
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">{featured ? "Featured item" : `Grid item ${item.id}`}</span>
                  <span className="mt-2 break-words text-sm font-extrabold">Item {item.id}</span>
                  {isEditing && <>
                    <span className="absolute bottom-2 left-2 rounded-md bg-white/85 px-1.5 py-1 font-mono text-[9px] font-semibold text-slate-500 shadow-sm dark:bg-slate-950/80 dark:text-slate-300">r{item.row} · c{item.column} · {item.rowSpan}×{item.columnSpan}</span>
                    <button type="button" onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); removeGridItem(item.id); }} aria-label={`Remove grid item ${item.id}`} className="absolute right-1.5 top-1.5 z-20 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-slate-500 opacity-100 shadow-sm transition hover:bg-rose-50 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 dark:bg-slate-950/80 dark:text-slate-300 dark:hover:bg-rose-950/60"><Trash2 className="h-3.5 w-3.5" /></button>
                    <button type="button" aria-label={`Resize grid item ${item.id}`} onPointerDown={(event) => beginPointerAction(event, item, "resize")} onKeyDown={(event) => resizeItemByKeyboard(event, item)} onClick={(event) => event.stopPropagation()} className="absolute bottom-0 right-0 z-20 flex h-7 w-7 cursor-nwse-resize items-center justify-center rounded-tl-xl bg-purple-700 text-white shadow-lg transition hover:bg-purple-800"><span className="block h-2.5 w-2.5 border-b-2 border-r-2 border-white/90" /></button>
                  </>}
                </div>;
              })}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400"><span className="rounded-lg bg-slate-100 px-2.5 py-1.5 dark:bg-slate-800">Gap {settings.rowGap}{settings.gapUnit} / {settings.columnGap}{settings.gapUnit}</span><span className="rounded-lg bg-slate-100 px-2.5 py-1.5 dark:bg-slate-800">Flow {settings.flow}</span><span className="rounded-lg bg-slate-100 px-2.5 py-1.5 dark:bg-slate-800">{firstOpenCell ? `${settings.columnsCount * settings.rowsCount - gridItems.reduce((sum, item) => sum + item.rowSpan * item.columnSpan, 0)} open cells` : "Grid full"}</span></div>
            <button type="button" disabled={!firstOpenCell || gridItems.length >= MAX_ITEMS} onClick={() => firstOpenCell && addGridItem(firstOpenCell.row, firstOpenCell.column)} className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-bold text-purple-800 transition hover:bg-purple-100 disabled:cursor-not-allowed disabled:opacity-45 dark:border-purple-900 dark:bg-purple-950/30 dark:text-purple-200"><Plus className="h-4 w-4" /> Add item</button>
          </div>
        </div>
      </StudioCard>

      <StudioCard className="overflow-hidden">
        <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Layout recipes</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Start from a layout, then drag and resize each item to fit.</p></div>
            <button type="button" onClick={resetSettings} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-500 transition hover:bg-slate-100 hover:text-purple-700 dark:hover:bg-slate-800 dark:hover:text-purple-300"><RotateCcw className="h-3.5 w-3.5" /> Reset</button>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {PRESETS.map((preset) => <button key={preset.id} type="button" onClick={() => applyPreset(preset)} aria-pressed={activePreset === preset.id} className={`rounded-xl border p-3 text-left transition ${activePreset === preset.id ? "border-purple-300 bg-purple-50 dark:border-purple-800 dark:bg-purple-950/30" : "border-slate-200 hover:border-purple-200 dark:border-slate-700"}`}><span className="block text-xs font-bold text-slate-800 dark:text-slate-100">{preset.label}</span><span className="mt-1 block text-[11px] leading-4 text-slate-500 dark:text-slate-400">{preset.description}</span></button>)}
          </div>
        </div>
      </StudioCard>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-5">
          <StudioCard className="overflow-hidden">
            <div className="p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2"><SlidersHorizontal className="h-5 w-5 text-purple-600 dark:text-purple-300" /><div><h2 className="font-bold text-slate-900 dark:text-white">Grid controls</h2><p className="text-xs text-slate-500 dark:text-slate-400">Customize the track system and generated code.</p></div></div>
              <div role="tablist" aria-label="Grid setting groups" className="mb-5 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                {PANEL_TABS.map((tab) => <button key={tab.id} id={`grid-tab-${tab.id}`} role="tab" type="button" aria-selected={activePanel === tab.id} aria-controls="grid-panel" onClick={() => setActivePanel(tab.id)} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition ${activePanel === tab.id ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"}`}>{tab.label}</button>)}
              </div>
              <div id="grid-panel" role="tabpanel" aria-labelledby={`grid-tab-${activePanel}`}>
                {activePanel === "tracks" && <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <NumberInput id="grid-columns-count" label="Columns" value={settings.columnsCount} onChange={(value) => updateDimension("columnsCount", value)} min="1" max="12" />
                    <NumberInput id="grid-rows-count" label="Rows" value={settings.rowsCount} onChange={(value) => updateDimension("rowsCount", value)} min="1" max="12" />
                  </div>
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                    <NumberInput id="grid-gap" label="Gap" value={settings.columnGap} onChange={updateGap} min="0" max="240" unit={settings.gapUnit} help="Sets row and column gaps to the same value." />
                    <SelectInput id="grid-gap-unit" label="Unit" value={settings.gapUnit} onChange={(value) => update("gapUnit", value)} options={[{ value: "px", label: "px" }, { value: "rem", label: "rem" }, { value: "em", label: "em" }]} />
                  </div>
                  <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                    <summary className="cursor-pointer text-sm font-bold text-slate-700 dark:text-slate-200">Advanced CSS track definitions</summary>
                    <div className="mt-4 space-y-4">
                      <TextInput id="grid-columns-template" label="grid-template-columns" value={settings.columnsTemplate} onChange={(value) => updateTrackTemplate("columnsTemplate", value)} onBlur={() => commitTrackTemplate("columnsTemplate")} placeholder="repeat(5, minmax(0, 1fr))" help="Explicit repeat() counts update the canvas after you leave this field." />
                      <TextInput id="grid-rows-template" label="grid-template-rows" value={settings.rowsTemplate} onChange={(value) => updateTrackTemplate("rowsTemplate", value)} onBlur={() => commitTrackTemplate("rowsTemplate")} placeholder="repeat(5, minmax(88px, auto))" />
                      <div className="grid gap-4 sm:grid-cols-2"><TextInput id="grid-auto-columns" label="Implicit columns" value={settings.autoColumns} onChange={(value) => update("autoColumns", value)} placeholder="auto" /><TextInput id="grid-auto-rows" label="Implicit rows" value={settings.autoRows} onChange={(value) => update("autoRows", value)} placeholder="minmax(88px, auto)" /></div>
                    </div>
                  </details>
                  <SelectInput id="grid-flow" label="Auto-placement flow" value={settings.flow} onChange={(value) => update("flow", value)} options={FLOW_OPTIONS} help="Dense flow backfills available spaces when the layout reflows." />
                </div>}

                {activePanel === "spacing" && <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4"><NumberInput id="grid-column-gap" label="Column gap" value={settings.columnGap} onChange={(value) => update("columnGap", value)} min="0" max="240" unit={settings.gapUnit} /><NumberInput id="grid-row-gap" label="Row gap" value={settings.rowGap} onChange={(value) => update("rowGap", value)} min="0" max="240" unit={settings.gapUnit} /></div>
                  <NumberInput id="grid-container-min-height" label="Canvas minimum height" value={settings.containerMinHeight} onChange={(value) => update("containerMinHeight", value)} min="0" max="1600" unit="px" help="Extra room makes align-content settings easier to see." />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectInput id="grid-align-items" label="Align items" value={settings.alignItems} onChange={(value) => update("alignItems", value)} options={ALIGN_OPTIONS} />
                    <SelectInput id="grid-justify-items" label="Justify items" value={settings.justifyItems} onChange={(value) => update("justifyItems", value)} options={ALIGN_OPTIONS} />
                    <SelectInput id="grid-align-content" label="Align content" value={settings.alignContent} onChange={(value) => update("alignContent", value)} options={CONTENT_OPTIONS} />
                    <SelectInput id="grid-justify-content" label="Justify content" value={settings.justifyContent} onChange={(value) => update("justifyContent", value)} options={CONTENT_OPTIONS} />
                  </div>
                </div>}

                {activePanel === "items" && <div className="space-y-4">
                  <NumberInput id="grid-item-count" label="Number of placed items" value={gridItems.length} onChange={setItemCount} min="1" max={Math.min(MAX_ITEMS, settings.columnsCount * settings.rowsCount)} help="The grid can hold one item per cell; add more directly from the canvas." />
                  <div className="grid grid-cols-2 gap-4">
                    <NumberInput id="grid-item-height" label="Minimum item height" value={settings.itemMinHeight} onChange={(value) => update("itemMinHeight", value)} min="48" max="480" unit="px" />
                    <NumberInput id="grid-item-padding" label="Item padding" value={settings.itemPadding} onChange={(value) => update("itemPadding", value)} min="0" max="96" unit="px" />
                    <NumberInput id="grid-item-radius" label="Corner radius" value={settings.itemRadius} onChange={(value) => update("itemRadius", value)} min="0" max="64" unit="px" />
                    <NumberInput id="grid-item-border" label="Border width" value={settings.itemBorderWidth} onChange={(value) => update("itemBorderWidth", value)} min="0" max="12" unit="px" />
                  </div>
                  <SelectInput id="grid-item-shadow" label="Item shadow" value={settings.shadow} onChange={(value) => update("shadow", value)} options={[{ value: "none", label: "No shadow" }, { value: "soft", label: "Soft surface" }, { value: "elevated", label: "Elevated card" }]} />
                  <div className="grid grid-cols-2 gap-4">
                    <ColorInput id="grid-canvas-color" label="Canvas background" value={settings.canvasColor} onChange={(value) => update("canvasColor", value)} />
                    <ColorInput id="grid-item-color" label="Item background" value={settings.itemColor} onChange={(value) => update("itemColor", value)} />
                    <ColorInput id="grid-feature-color" label="Featured item" value={settings.featuredColor} onChange={(value) => update("featuredColor", value)} />
                    <ColorInput id="grid-text-color" label="Item text" value={settings.textColor} onChange={(value) => update("textColor", value)} />
                    <ColorInput id="grid-border-color" label="Border color" value={settings.borderColor} onChange={(value) => update("borderColor", value)} />
                  </div>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><input type="checkbox" checked={settings.featureFirst} onChange={(event) => update("featureFirst", event.target.checked)} className="mt-0.5 h-4 w-4 accent-purple-600" /><span><span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">Highlight the first item</span><span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-slate-400">Its track span and position can be changed with the canvas handles.</span></span></label>
                  <p className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500 dark:bg-slate-950 dark:text-slate-400">Drag an item to move it. Use its lower-right handle to resize across tracks. Arrow keys move focused items; the resize handle also supports arrow keys.</p>
                </div>}

                {activePanel === "responsive" && <div className="space-y-4">
                  <div className="rounded-xl bg-purple-50 p-3 text-xs leading-5 text-purple-900 dark:bg-purple-950/30 dark:text-purple-200">At the configured breakpoints, placed items reflow into normal grid order to avoid off-screen tracks.</div>
                  <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Tablet layout</span><span className="text-xs text-slate-500 dark:text-slate-400">Use these tracks below the breakpoint</span></span><input type="checkbox" checked={settings.tabletEnabled} onChange={(event) => update("tabletEnabled", event.target.checked)} className="h-4 w-4 accent-purple-600" /></label>
                  <div className={`grid gap-4 sm:grid-cols-2 ${settings.tabletEnabled ? "" : "opacity-50"}`}><NumberInput id="grid-tablet-breakpoint" label="Tablet max-width" value={settings.tabletBreakpoint} onChange={(value) => update("tabletBreakpoint", value)} min="769" max="1600" unit="px" disabled={!settings.tabletEnabled} /><TextInput id="grid-tablet-columns" label="Tablet columns" value={settings.tabletColumns} onChange={(value) => update("tabletColumns", value)} placeholder="repeat(3, minmax(0, 1fr))" disabled={!settings.tabletEnabled} /></div>
                  <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Mobile layout</span><span className="text-xs text-slate-500 dark:text-slate-400">Use these tracks below the breakpoint</span></span><input type="checkbox" checked={settings.mobileEnabled} onChange={(event) => update("mobileEnabled", event.target.checked)} className="h-4 w-4 accent-purple-600" /></label>
                  <div className={`grid gap-4 sm:grid-cols-2 ${settings.mobileEnabled ? "" : "opacity-50"}`}><NumberInput id="grid-mobile-breakpoint" label="Mobile max-width" value={settings.mobileBreakpoint} onChange={(value) => update("mobileBreakpoint", value)} min="320" max="768" unit="px" disabled={!settings.mobileEnabled} /><TextInput id="grid-mobile-columns" label="Mobile columns" value={settings.mobileColumns} onChange={(value) => update("mobileColumns", value)} placeholder="1fr" disabled={!settings.mobileEnabled} /></div>
                  <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">Breakpoints stay ordered: mobile 320–768px, tablet 769–1600px.</p>
                </div>}
              </div>
            </div>
          </StudioCard>
        </div>

        <div className="space-y-5 xl:col-span-7">
          <StudioCard className="overflow-hidden">
            <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><Code2 className="h-5 w-5 text-purple-600" />Generated markup & styles</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Copy each part separately, or download a ready-to-open HTML file.</p></div><button type="button" onClick={() => downloadText("css-grid-layout.html", standaloneHtml(settings, gridItems))} className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-3 py-2.5 text-xs font-bold text-purple-800 transition hover:bg-purple-100 dark:border-purple-900 dark:bg-purple-950/30 dark:text-purple-200"><Download className="h-4 w-4" /><span className="hidden sm:inline">Standalone HTML</span></button></div>
              {copyMessage && <p role="status" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"><Check className="h-3.5 w-3.5" />{copyMessage}</p>}
              <div role="tablist" aria-label="Generated framework format" className="mt-5 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 dark:bg-slate-800">{OUTPUT_FORMATS.map((format) => <button key={format.id} id={`grid-format-${format.id}`} type="button" role="tab" aria-selected={activeFormat === format.id} onClick={() => setActiveFormat(format.id)} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition ${activeFormat === format.id ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500 dark:text-slate-400"}`}>{format.label}</button>)}</div>
            </div>
            <div className="grid gap-4 p-4 lg:grid-cols-2 sm:p-6">
              <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950"><h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">{activeFormat === "tailwind" ? "React JSX" : "HTML markup"}</h3><div className="flex gap-1.5"><button type="button" onClick={() => copyText(generated.markup, "Markup")} aria-label="Copy generated markup" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-500 transition hover:bg-purple-100 hover:text-purple-700 dark:hover:bg-purple-950/40 dark:hover:text-purple-300"><Copy className="h-3.5 w-3.5" /> Copy</button><button type="button" onClick={() => downloadText(`css-grid-markup.${generated.markupLanguage}`, generated.markup)} aria-label="Download generated markup" className="rounded-lg p-1.5 text-slate-500 hover:bg-purple-100 hover:text-purple-700 dark:hover:bg-purple-950/40 dark:hover:text-purple-300"><Download className="h-3.5 w-3.5" /></button></div></div>
                <pre role="tabpanel" aria-labelledby={`grid-format-${activeFormat}`} className="max-h-[28rem] min-h-64 overflow-auto bg-white p-4 text-xs leading-6 text-slate-800 dark:bg-slate-900 dark:text-slate-100 sm:p-5"><code>{generated.markup || "<!-- Add grid items in the canvas to generate markup. -->"}</code></pre>
              </section>
              <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950"><h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">{activeFormat === "tailwind" ? "Tailwind CSS layer" : `${activeFormat.toUpperCase()} styles`}</h3><div className="flex gap-1.5"><button type="button" onClick={() => copyText(generated.styles, "Styles")} aria-label="Copy generated styles" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-500 transition hover:bg-purple-100 hover:text-purple-700 dark:hover:bg-purple-950/40 dark:hover:text-purple-300"><Copy className="h-3.5 w-3.5" /> Copy</button><button type="button" onClick={() => downloadText(`css-grid-layout.${generated.styleLanguage}`, generated.styles)} aria-label="Download generated styles" className="rounded-lg p-1.5 text-slate-500 hover:bg-purple-100 hover:text-purple-700 dark:hover:bg-purple-950/40 dark:hover:text-purple-300"><Download className="h-3.5 w-3.5" /></button></div></div>
                <pre role="tabpanel" aria-labelledby={`grid-format-${activeFormat}`} className="max-h-[28rem] min-h-64 overflow-auto bg-slate-950 p-4 text-xs leading-6 text-slate-100 sm:p-5"><code>{generated.styles}</code></pre>
              </section>
              {activeFormat === "bootstrap" && <p className="flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-900 dark:bg-blue-950/30 dark:text-blue-200 lg:col-span-2"><Sparkles className="mt-0.5 h-4 w-4 shrink-0" />Bootstrap 5 supplies the <code>d-grid</code> display utility; custom track rules preserve your exact grid placements.</p>}
              {activeFormat === "tailwind" && <p className="flex items-start gap-2 rounded-xl bg-cyan-50 p-3 text-xs leading-5 text-cyan-900 dark:bg-cyan-950/30 dark:text-cyan-200 lg:col-span-2"><Sparkles className="mt-0.5 h-4 w-4 shrink-0" />Add the component stylesheet to your Tailwind input CSS. Its <code>@layer components</code> rules remain overridable with utility classes.</p>}
            </div>
          </StudioCard>
        </div>
      </div>

      <StudioCard className="grid gap-4 p-5 sm:grid-cols-3 sm:p-6">
        <div className="flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Grid2X2 className="h-5 w-5" /></div><div><h2 className="text-sm font-bold text-slate-900 dark:text-white">Click, drag, resize</h2><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Place items directly in grid cells, move them with pointer or keyboard, and size them across tracks.</p></div></div>
        <div className="flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Palette className="h-5 w-5" /></div><div><h2 className="text-sm font-bold text-slate-900 dark:text-white">Tune every surface</h2><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Customize item colors, border, radius, padding, elevation, gaps, and alignment.</p></div></div>
        <div className="flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Rows3 className="h-5 w-5" /></div><div><h2 className="text-sm font-bold text-slate-900 dark:text-white">Ship responsive code</h2><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Export exact placements plus breakpoint reflow rules for CSS, Tailwind, Bootstrap, or SCSS.</p></div></div>
      </StudioCard>
    </StudioPage>
  );
}
