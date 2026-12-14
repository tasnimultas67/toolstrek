"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Circle,
  Code2,
  Copy,
  Download,
  Eye,
  Image as ImageIcon,
  Layers2,
  MoveUpRight,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import ToolPageShell from "../ToolPageShell";

const DEFAULT_POINTS = [
  { x: 50, y: 3 },
  { x: 97, y: 96 },
  { x: 3, y: 96 },
];

function regularPolygon(sides, rotation = -90, radius = 46) {
  return Array.from({ length: sides }, (_, index) => {
    const angle = ((rotation + index * (360 / sides)) * Math.PI) / 180;
    return {
      x: Number((50 + Math.cos(angle) * radius).toFixed(1)),
      y: Number((50 + Math.sin(angle) * radius).toFixed(1)),
    };
  });
}

function starPoints(spikes = 5, outer = 48, inner = 21) {
  return Array.from({ length: spikes * 2 }, (_, index) => {
    const angle = ((-90 + index * (180 / spikes)) * Math.PI) / 180;
    const radius = index % 2 === 0 ? outer : inner;
    return {
      x: Number((50 + Math.cos(angle) * radius).toFixed(1)),
      y: Number((50 + Math.sin(angle) * radius).toFixed(1)),
    };
  });
}

const POLYGON_PRESETS = [
  { id: "triangle", name: "Triangle", category: "Basics", points: DEFAULT_POINTS },
  { id: "diamond", name: "Diamond", category: "Basics", points: [{ x: 50, y: 2 }, { x: 98, y: 50 }, { x: 50, y: 98 }, { x: 2, y: 50 }] },
  { id: "pentagon", name: "Pentagon", category: "Basics", points: regularPolygon(5) },
  { id: "hexagon", name: "Hexagon", category: "Basics", points: regularPolygon(6, -90, 47) },
  { id: "octagon", name: "Octagon", category: "Basics", points: regularPolygon(8, -67.5, 48) },
  { id: "star", name: "Star", category: "Decorative", points: starPoints() },
  { id: "burst", name: "Burst", category: "Decorative", points: starPoints(12, 49, 40) },
  { id: "chevron", name: "Chevron", category: "Arrows", points: [{ x: 0, y: 0 }, { x: 66, y: 0 }, { x: 100, y: 50 }, { x: 66, y: 100 }, { x: 0, y: 100 }, { x: 34, y: 50 }] },
  { id: "arrow", name: "Arrow", category: "Arrows", points: [{ x: 0, y: 30 }, { x: 60, y: 30 }, { x: 60, y: 5 }, { x: 100, y: 50 }, { x: 60, y: 95 }, { x: 60, y: 70 }, { x: 0, y: 70 }] },
  { id: "parallelogram", name: "Parallelogram", category: "Geometry", points: [{ x: 25, y: 2 }, { x: 98, y: 2 }, { x: 75, y: 98 }, { x: 2, y: 98 }] },
  { id: "trapezoid", name: "Trapezoid", category: "Geometry", points: [{ x: 25, y: 3 }, { x: 75, y: 3 }, { x: 98, y: 97 }, { x: 2, y: 97 }] },
  { id: "frame", name: "Frame", category: "Geometry", points: [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 22 }, { x: 72, y: 22 }, { x: 72, y: 78 }, { x: 100, y: 78 }, { x: 100, y: 100 }, { x: 0, y: 100 }, { x: 0, y: 78 }, { x: 28, y: 78 }, { x: 28, y: 22 }, { x: 0, y: 22 }] },
  { id: "cross", name: "Cross", category: "Geometry", points: [{ x: 35, y: 0 }, { x: 65, y: 0 }, { x: 65, y: 35 }, { x: 100, y: 35 }, { x: 100, y: 65 }, { x: 65, y: 65 }, { x: 65, y: 100 }, { x: 35, y: 100 }, { x: 35, y: 65 }, { x: 0, y: 65 }, { x: 0, y: 35 }, { x: 35, y: 35 }] },
  { id: "shield", name: "Shield", category: "UI shapes", points: [{ x: 50, y: 0 }, { x: 95, y: 16 }, { x: 88, y: 68 }, { x: 50, y: 100 }, { x: 12, y: 68 }, { x: 5, y: 16 }] },
  { id: "tag", name: "Price tag", category: "UI shapes", points: [{ x: 0, y: 0 }, { x: 72, y: 0 }, { x: 100, y: 50 }, { x: 72, y: 100 }, { x: 0, y: 100 }] },
  { id: "ticket", name: "Ticket", category: "UI shapes", points: [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 35 }, { x: 90, y: 42 }, { x: 90, y: 58 }, { x: 100, y: 65 }, { x: 100, y: 100 }, { x: 0, y: 100 }, { x: 0, y: 65 }, { x: 10, y: 58 }, { x: 10, y: 42 }, { x: 0, y: 35 }] },
  { id: "chevron-banner", name: "Ribbon", category: "UI shapes", points: [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 88, y: 50 }, { x: 100, y: 100 }, { x: 0, y: 100 }, { x: 12, y: 50 }] },
];

const PATH_PRESETS = [
  { id: "heart", name: "Heart", d: "M 220 300 C 205 280 40 175 40 105 C 40 30 140 20 220 105 C 300 20 400 30 400 105 C 400 175 235 280 220 300 Z" },
  { id: "wave", name: "Wave", d: "M 0 80 C 90 20 150 20 240 80 C 330 140 390 140 480 80 L 480 320 L 0 320 Z" },
  { id: "blob", name: "Soft blob", d: "M 220 24 C 295 4 376 58 405 126 C 437 201 387 286 317 317 C 246 350 151 339 91 291 C 29 242 12 154 57 93 C 95 41 158 42 220 24 Z" },
  { id: "cloud", name: "Cloud", d: "M 83 278 C 28 278 18 206 65 181 C 58 112 139 77 191 117 C 221 34 341 45 355 129 C 431 115 473 204 425 250 C 412 268 390 278 365 278 Z" },
  { id: "capsule", name: "Capsule", d: "M 120 20 L 360 20 A 100 100 0 0 1 360 220 L 120 220 A 100 100 0 0 1 120 20 Z" },
];

const INITIAL_GEOMETRY = {
  circleX: 50, circleY: 50, circleR: 46,
  ellipseX: 50, ellipseY: 50, ellipseRx: 46, ellipseRy: 36,
  top: 8, right: 8, bottom: 8, left: 8,
  radiusTopLeft: 20, radiusTopRight: 20, radiusBottomRight: 20, radiusBottomLeft: 20,
};

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1100&q=85";
const buttonBase = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500";
const subtleButton = `${buttonBase} border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:text-violet-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-violet-300`;
const primaryButton = `${buttonBase} border-violet-600 bg-violet-600 text-white shadow-sm hover:border-violet-700 hover:bg-violet-700`;
const panelClass = "rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";

function clamp(value, min, max) {
  const number = Number(value);
  return Math.min(max, Math.max(min, Number.isFinite(number) ? number : min));
}

function formatNumber(value) {
  return Number(Number(value).toFixed(1)).toString();
}

function transformPoint(point, rotation, scaleX, scaleY) {
  const radians = (rotation * Math.PI) / 180;
  const x = (point.x - 50) * (scaleX / 100);
  const y = (point.y - 50) * (scaleY / 100);
  return {
    x: clamp(50 + x * Math.cos(radians) - y * Math.sin(radians), 0, 100),
    y: clamp(50 + x * Math.sin(radians) + y * Math.cos(radians), 0, 100),
  };
}

function inverseTransformPoint(point, rotation, scaleX, scaleY) {
  const radians = (-rotation * Math.PI) / 180;
  const x = point.x - 50;
  const y = point.y - 50;
  const rotatedX = x * Math.cos(radians) - y * Math.sin(radians);
  const rotatedY = x * Math.sin(radians) + y * Math.cos(radians);
  return {
    x: clamp(50 + rotatedX / (scaleX / 100), 0, 100),
    y: clamp(50 + rotatedY / (scaleY / 100), 0, 100),
  };
}

function cleanPath(value) {
  return value.replace(/[^MmLlHhVvCcSsQqTtAaZzEe0-9.,+\-\s]/g, "").slice(0, 1000);
}

function polygonCss(points, fillRule, rotation, scaleX, scaleY) {
  const transformed = points.map((point) => transformPoint(point, rotation, scaleX, scaleY));
  const coords = transformed.map(({ x, y }) => `${formatNumber(x)}% ${formatNumber(y)}%`).join(", ");
  return `polygon(${fillRule}, ${coords})`;
}

function makeClipPath(kind, points, geometry, fillRule, rotation, scaleX, scaleY, pathD) {
  if (kind === "circle") return `circle(${geometry.circleR}% at ${geometry.circleX}% ${geometry.circleY}%)`;
  if (kind === "ellipse") return `ellipse(${geometry.ellipseRx}% ${geometry.ellipseRy}% at ${geometry.ellipseX}% ${geometry.ellipseY}%)`;
  if (kind === "inset") {
    const corners = [geometry.radiusTopLeft, geometry.radiusTopRight, geometry.radiusBottomRight, geometry.radiusBottomLeft].map((value) => `${value}px`).join(" ");
    return `inset(${geometry.top}% ${geometry.right}% ${geometry.bottom}% ${geometry.left}% round ${corners})`;
  }
  if (kind === "path") return `path(${fillRule}, "${pathD.trim()}")`;
  return polygonCss(points, fillRule, rotation, scaleX, scaleY);
}

function Field({ label, value, onChange, min = 0, max = 100, step = 1, suffix, help }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
        <span>{label}</span>
        <span className="font-mono font-medium text-slate-500 dark:text-slate-400">{value}{suffix || ""}</span>
      </span>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer accent-violet-600"
      />
      {help ? <span className="mt-1 block text-[11px] leading-4 text-slate-500 dark:text-slate-400">{help}</span> : null}
    </label>
  );
}

function NumberField({ label, value, onChange, min = 0, max = 100, step = 1, suffix = "%" }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span>
      <span className="flex items-center rounded-lg border border-slate-200 bg-white pr-2 dark:border-slate-700 dark:bg-slate-950">
        <input aria-label={label} type="number" min={min} max={max} step={step} value={value} onChange={(event) => onChange(clamp(event.target.value, min, max))} className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-slate-800 outline-none dark:text-slate-100" />
        <span className="text-xs text-slate-400">{suffix}</span>
      </span>
    </label>
  );
}

function SectionHeading({ icon: Icon, children, detail }) {
  return (
    <div className="mb-4 flex items-start gap-2.5">
      <span className="mt-0.5 rounded-lg bg-violet-50 p-2 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300"><Icon className="h-4 w-4" /></span>
      <div><h3 className="text-sm font-bold text-slate-900 dark:text-white">{children}</h3>{detail ? <p className="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{detail}</p> : null}</div>
    </div>
  );
}

export default function CssClipPathGenerator() {
  const [kind, setKind] = useState("polygon");
  const [presetId, setPresetId] = useState("triangle");
  const [points, setPoints] = useState(DEFAULT_POINTS);
  const [selectedPoint, setSelectedPoint] = useState(0);
  const [geometry, setGeometry] = useState(INITIAL_GEOMETRY);
  const [rotation, setRotation] = useState(0);
  const [scaleX, setScaleX] = useState(100);
  const [scaleY, setScaleY] = useState(100);
  const [fillRule, setFillRule] = useState("nonzero");
  const [pathD, setPathD] = useState(PATH_PRESETS[0].d);
  const [width, setWidth] = useState(440);
  const [height, setHeight] = useState(320);
  const [imageSource, setImageSource] = useState(DEFAULT_IMAGE);
  const [imageFailed, setImageFailed] = useState(false);
  const [canvasColor, setCanvasColor] = useState("#eef0f7");
  const [surface, setSurface] = useState("grid");
  const [showGuides, setShowGuides] = useState(true);
  const [showOutside, setShowOutside] = useState(false);
  const [codeTab, setCodeTab] = useState("css");
  const [includePrefix, setIncludePrefix] = useState(true);
  const [copied, setCopied] = useState(false);
  const [savedShapes, setSavedShapes] = useState([]);
  const [saveName, setSaveName] = useState("");
  const [hydratedSaved, setHydratedSaved] = useState(false);
  const [activePresetGroup, setActivePresetGroup] = useState("All");
  const [presetOpen, setPresetOpen] = useState(true);
  const [sourceTab, setSourceTab] = useState("gallery");
  const [draggingPoint, setDraggingPoint] = useState(false);
  const svgRef = useRef(null);
  const uploadRef = useRef(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = JSON.parse(window.localStorage.getItem("toolstrek-clip-path-shapes") || "[]");
        if (Array.isArray(saved)) setSavedShapes(saved);
      } catch {
        setSavedShapes([]);
      }
      setHydratedSaved(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydratedSaved) return;
    try {
      window.localStorage.setItem("toolstrek-clip-path-shapes", JSON.stringify(savedShapes));
    } catch {
      toast.error("This browser could not save your shape library.");
    }
  }, [savedShapes, hydratedSaved]);

  const transformedPoints = useMemo(() => points.map((point) => transformPoint(point, rotation, scaleX, scaleY)), [points, rotation, scaleX, scaleY]);
  const clipPath = useMemo(() => makeClipPath(kind, points, geometry, fillRule, rotation, scaleX, scaleY, pathD), [kind, points, geometry, fillRule, rotation, scaleX, scaleY, pathD]);
  const cssCode = useMemo(() => `${includePrefix ? `-webkit-clip-path: ${clipPath};\n` : ""}clip-path: ${clipPath};`, [includePrefix, clipPath]);
  const tailwindCode = useMemo(() => `[clip-path:${clipPath.replace(/\s+/g, "_")}]`, [clipPath]);
  const svgCode = useMemo(() => {
    let shape = "";
    if (kind === "circle") shape = `<circle cx="${width * geometry.circleX / 100}" cy="${height * geometry.circleY / 100}" r="${Math.sqrt((width ** 2 + height ** 2) / 2) * geometry.circleR / 100}" />`;
    else if (kind === "ellipse") shape = `<ellipse cx="${width * geometry.ellipseX / 100}" cy="${height * geometry.ellipseY / 100}" rx="${width * geometry.ellipseRx / 100}" ry="${height * geometry.ellipseRy / 100}" />`;
    else if (kind === "path") shape = `<path d="${pathD.trim()}" />`;
    else if (kind === "inset") {
      const x = width * geometry.left / 100;
      const y = height * geometry.top / 100;
      const rectWidth = width * (100 - geometry.left - geometry.right) / 100;
      const rectHeight = height * (100 - geometry.top - geometry.bottom) / 100;
      const [tl, tr, br, bl] = [geometry.radiusTopLeft, geometry.radiusTopRight, geometry.radiusBottomRight, geometry.radiusBottomLeft].map((radius) => Math.min(radius, rectWidth / 2, rectHeight / 2));
      shape = `<path d="M ${x + tl} ${y} H ${x + rectWidth - tr} Q ${x + rectWidth} ${y} ${x + rectWidth} ${y + tr} V ${y + rectHeight - br} Q ${x + rectWidth} ${y + rectHeight} ${x + rectWidth - br} ${y + rectHeight} H ${x + bl} Q ${x} ${y + rectHeight} ${x} ${y + rectHeight - bl} V ${y + tl} Q ${x} ${y} ${x + tl} ${y} Z" />`;
    }
    else {
      const coords = transformedPoints.map(({ x, y }) => `${formatNumber(width * x / 100)},${formatNumber(height * y / 100)}`).join(" ");
      shape = `<polygon points="${coords}" />`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n  <defs>\n    <clipPath id="clip-shape" clipPathUnits="userSpaceOnUse">\n      <g clip-rule="${fillRule}">${shape}</g>\n    </clipPath>\n  </defs>\n  <image href="YOUR_IMAGE_URL" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" clip-path="url(#clip-shape)" />\n</svg>`;
  }, [kind, width, height, geometry, pathD, transformedPoints, fillRule]);
  const activeCode = codeTab === "tailwind" ? tailwindCode : codeTab === "svg" ? svgCode : cssCode;

  const updateGeometry = useCallback((key, value) => setGeometry((current) => ({ ...current, [key]: value })), []);
  const setImageUrl = (value) => {
    setImageFailed(false);
    setImageSource(value);
  };

  const choosePreset = (preset) => {
    setKind("polygon");
    setPresetId(preset.id);
    setPoints(preset.points.map((point) => ({ ...point })));
    setSelectedPoint(0);
    setRotation(0);
    setScaleX(100);
    setScaleY(100);
  };

  const applyPathPreset = (preset) => {
    setKind("path");
    setPresetId(preset.id);
    setPathD(preset.d);
    setFillRule("nonzero");
  };

  const updatePoint = (index, key, value) => {
    setPoints((current) => current.map((point, pointIndex) => pointIndex === index ? { ...point, [key]: clamp(value, 0, 100) } : point));
  };

  const updateFromPointer = (event) => {
    if (!draggingPoint || !svgRef.current || kind !== "polygon") return;
    const bounds = svgRef.current.getBoundingClientRect();
    const displayPoint = {
      x: clamp(((event.clientX - bounds.left) / bounds.width) * 100, 0, 100),
      y: clamp(((event.clientY - bounds.top) / bounds.height) * 100, 0, 100),
    };
    const rawPoint = inverseTransformPoint(displayPoint, rotation, scaleX, scaleY);
    setPoints((current) => current.map((point, index) => index === selectedPoint ? rawPoint : point));
  };

  const addPoint = () => {
    if (points.length >= 32) return toast.info("A polygon can have up to 32 points.");
    const next = [...points];
    const index = clamp(selectedPoint, 0, next.length - 1);
    const following = next[(index + 1) % next.length];
    const midpoint = { x: (next[index].x + following.x) / 2, y: (next[index].y + following.y) / 2 };
    next.splice(index + 1, 0, midpoint);
    setPoints(next);
    setSelectedPoint(index + 1);
    setPresetId("custom");
  };

  const removePoint = () => {
    if (points.length <= 3) return toast.info("A polygon needs at least three points.");
    setPoints((current) => current.filter((_, index) => index !== selectedPoint));
    setSelectedPoint(Math.max(0, selectedPoint - 1));
    setPresetId("custom");
  };

  const addPathCommand = (command) => {
    const commands = {
      line: " L 50 50",
      quadratic: " Q 50 10 80 50",
      cubic: " C 25 25 75 75 100 100",
      arc: " A 24 24 0 0 1 80 50",
      close: " Z",
      move: " M 50 50",
    };
    setPathD((current) => `${current.trim()}${commands[command]}`);
  };

  const reset = () => {
    choosePreset(POLYGON_PRESETS[0]);
    setGeometry(INITIAL_GEOMETRY);
    setFillRule("nonzero");
    setPathD(PATH_PRESETS[0].d);
    setWidth(440);
    setHeight(320);
    setImageUrl(DEFAULT_IMAGE);
    setCanvasColor("#eef0f7");
    setRotation(0);
    setScaleX(100);
    setScaleY(100);
    setShowGuides(true);
    setShowOutside(false);
    toast.success("Clip path reset to the default shape.");
  };

  const randomize = () => {
    const preset = POLYGON_PRESETS[Math.floor(Math.random() * POLYGON_PRESETS.length)];
    choosePreset(preset);
    setRotation(Math.floor(Math.random() * 31) - 15);
    setScaleX(Math.floor(Math.random() * 36) + 82);
    setScaleY(Math.floor(Math.random() * 36) + 82);
    toast.success("A new shape is ready to refine.");
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      toast.success("Code copied to clipboard.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Clipboard access was blocked by this browser.");
    }
  };

  const downloadCode = () => {
    const type = codeTab === "svg" ? "image/svg+xml" : "text/css";
    const extension = codeTab === "svg" ? "svg" : "css";
    const blobUrl = URL.createObjectURL(new Blob([activeCode], { type }));
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = `toolstrek-clip-path.${extension}`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  };

  const shareLink = async () => {
    const state = { kind, presetId, points, geometry, rotation, scaleX, scaleY, fillRule, pathD, width, height, canvasColor, showGuides, showOutside, imageSource: imageSource.startsWith("blob:") || imageSource.length > 1800 ? "" : imageSource };
    const url = new URL(window.location.href);
    url.searchParams.set("clip", btoa(unescape(encodeURIComponent(JSON.stringify(state)))));
    try {
      await navigator.clipboard.writeText(url.toString());
      toast.success("Share link copied. It restores your current shape and settings.");
    } catch {
      toast.error("Could not copy the share link.");
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const encoded = new URLSearchParams(window.location.search).get("clip");
      if (!encoded) return;
      try {
        const state = JSON.parse(decodeURIComponent(escape(atob(encoded))));
        if (state.kind) setKind(state.kind);
        if (state.presetId) setPresetId(state.presetId);
        if (Array.isArray(state.points) && state.points.length >= 3 && state.points.length <= 32) setPoints(state.points);
        if (state.geometry) setGeometry((current) => ({ ...current, ...state.geometry }));
        if (Number.isFinite(state.rotation)) setRotation(state.rotation);
        if (Number.isFinite(state.scaleX)) setScaleX(state.scaleX);
        if (Number.isFinite(state.scaleY)) setScaleY(state.scaleY);
        if (state.fillRule === "evenodd" || state.fillRule === "nonzero") setFillRule(state.fillRule);
        if (typeof state.pathD === "string") setPathD(cleanPath(state.pathD));
        if (Number.isFinite(state.width)) setWidth(clamp(state.width, 240, 720));
        if (Number.isFinite(state.height)) setHeight(clamp(state.height, 180, 520));
        if (/^#[0-9a-f]{6}$/i.test(state.canvasColor)) setCanvasColor(state.canvasColor);
        if (typeof state.showGuides === "boolean") setShowGuides(state.showGuides);
        if (typeof state.showOutside === "boolean") setShowOutside(state.showOutside);
        if (typeof state.imageSource === "string" && state.imageSource.length <= 1800 && /^https?:\/\//i.test(state.imageSource)) {
          setImageFailed(false);
          setImageSource(state.imageSource);
        }
      } catch {
        toast.error("This clip path share link could not be read.");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const saveCurrentShape = () => {
    const name = saveName.trim() || `${kind[0].toUpperCase()}${kind.slice(1)} shape ${savedShapes.length + 1}`;
    const record = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, kind, presetId, points, geometry, rotation, scaleX, scaleY, fillRule, pathD };
    setSavedShapes((current) => [record, ...current].slice(0, 24));
    setSaveName("");
    toast.success(`“${name}” saved in this browser.`);
  };

  const loadSavedShape = (saved) => {
    setKind(saved.kind);
    setPresetId(saved.presetId || "custom");
    setPoints(saved.points || DEFAULT_POINTS);
    setGeometry((current) => ({ ...current, ...saved.geometry }));
    setRotation(saved.rotation || 0);
    setScaleX(saved.scaleX || 100);
    setScaleY(saved.scaleY || 100);
    setFillRule(saved.fillRule || "nonzero");
    setPathD(saved.pathD || PATH_PRESETS[0].d);
  };

  const uploadImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Choose an image file to preview.");
    if (imageSource.startsWith("blob:")) URL.revokeObjectURL(imageSource);
    setImageUrl(URL.createObjectURL(file));
    setSourceTab("url");
    toast.success("Your image is previewed locally in this browser.");
  };

  const previewSurface = surface === "grid"
    ? { backgroundColor: "#fff", backgroundImage: "linear-gradient(45deg,#e2e8f0 25%,transparent 25%),linear-gradient(-45deg,#e2e8f0 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e2e8f0 75%),linear-gradient(-45deg,transparent 75%,#e2e8f0 75%)", backgroundSize: "20px 20px", backgroundPosition: "0 0,0 10px,10px -10px,-10px 0" }
    : surface === "custom" ? { backgroundColor: canvasColor } : { backgroundColor: surface === "dark" ? "#111827" : "#ffffff" };

  const shapeTypes = [
    { id: "polygon", label: "Polygon" },
    { id: "circle", label: "Circle" },
    { id: "ellipse", label: "Ellipse" },
    { id: "inset", label: "Inset" },
    { id: "path", label: "Custom path" },
  ];
  const visiblePresets = activePresetGroup === "All" ? POLYGON_PRESETS : POLYGON_PRESETS.filter((preset) => preset.category === activePresetGroup);
  const presetGroups = ["All", ...new Set(POLYGON_PRESETS.map((preset) => preset.category))];

  return (
    <ToolPageShell widthClassName="max-w-7xl">
      <div className="space-y-5 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Clip path shape type">
            {shapeTypes.map((shape) => (
              <button key={shape.id} type="button" onClick={() => setKind(shape.id)} aria-pressed={kind === shape.id} className={`${buttonBase} ${kind === shape.id ? "border-violet-600 bg-violet-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-violet-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}>
                {shape.id === "circle" ? <Circle className="h-4 w-4" /> : shape.id === "path" ? <MoveUpRight className="h-4 w-4" /> : shape.id === "polygon" ? <Layers2 className="h-4 w-4" /> : null}
                {shape.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={subtleButton} onClick={randomize}><Shuffle className="h-4 w-4" /> Surprise me</button>
            <button type="button" className={subtleButton} onClick={reset}><RotateCcw className="h-4 w-4" /> Reset</button>
          </div>
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(340px,0.9fr)]">
          <div className="space-y-5">
            <section className={`${panelClass} overflow-hidden`}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                <div><h2 className="text-sm font-bold text-slate-900 dark:text-white">Live canvas</h2><p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Drag polygon handles or tune the shape with exact values.</p></div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">W <input aria-label="Preview width" type="number" min="240" max="720" value={width} onChange={(event) => setWidth(clamp(event.target.value, 240, 720))} className="w-16 rounded-lg border border-slate-200 bg-transparent px-2 py-1.5 dark:border-slate-700" /><span>px</span></label>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">H <input aria-label="Preview height" type="number" min="180" max="520" value={height} onChange={(event) => setHeight(clamp(event.target.value, 180, 520))} className="w-16 rounded-lg border border-slate-200 bg-transparent px-2 py-1.5 dark:border-slate-700" /><span>px</span></label>
                </div>
              </div>
              <div className="overflow-x-auto p-5">
                <div className="mx-auto w-max max-w-none rounded-2xl border border-slate-200 p-3 dark:border-slate-800" style={previewSurface}>
                  <div className="relative overflow-hidden rounded-xl" style={{ width, height, background: "linear-gradient(135deg,#8b5cf6 0%,#06b6d4 45%,#f97316 100%)" }}>
                    {showOutside && !imageFailed && imageSource ? <img src={imageSource} alt="" aria-hidden="true" onError={() => setImageFailed(true)} className="absolute inset-0 h-full w-full object-cover opacity-20" /> : null}
                    {!imageFailed && imageSource ? <img src={imageSource} alt="" aria-hidden="true" onError={() => setImageFailed(true)} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath, WebkitClipPath: clipPath }} /> : <div aria-hidden="true" className="absolute inset-0" style={{ clipPath, WebkitClipPath: clipPath, background: "linear-gradient(135deg,#8b5cf6 0%,#06b6d4 45%,#f97316 100%)" }} />}
                    {showGuides ? (
                      <svg ref={svgRef} viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full touch-none" onPointerMove={updateFromPointer} onPointerUp={() => setDraggingPoint(false)} onPointerCancel={() => setDraggingPoint(false)} aria-label="Interactive clip path guide">
                        {kind === "polygon" ? <>
                          <polygon points={transformedPoints.map((point) => `${point.x},${point.y}`).join(" ")} fill="none" stroke="rgba(255,255,255,.98)" strokeWidth=".7" vectorEffect="non-scaling-stroke" strokeDasharray="4 3" />
                          {transformedPoints.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r={selectedPoint === index ? 1.8 : 1.35} fill={selectedPoint === index ? "#7c3aed" : "#fff"} stroke="#fff" strokeWidth=".5" vectorEffect="non-scaling-stroke" className="cursor-grab active:cursor-grabbing" onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); setSelectedPoint(index); setDraggingPoint(true); svgRef.current?.setPointerCapture(event.pointerId); }} />)}
                        </> : <>
                          <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(255,255,255,.65)" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
                          <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,.65)" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
                        </>}
                      </svg>
                    ) : null}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 dark:border-slate-800">
                <span className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><Eye className="h-4 w-4" />Preview uses an image mask; the element keeps its full layout box.</span>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setShowOutside((value) => !value)} aria-pressed={showOutside} className={`${buttonBase} min-h-8 px-2.5 py-1 text-xs ${showOutside ? "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-300" : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}>{showOutside ? "Hide outside" : "Show outside"}</button>
                  <button type="button" onClick={() => setShowGuides((value) => !value)} aria-pressed={showGuides} className={`${buttonBase} min-h-8 px-2.5 py-1 text-xs ${showGuides ? "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-300" : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}>{showGuides ? "Hide guides" : "Show guides"}</button>
                </div>
              </div>
            </section>

            <section className={`${panelClass} p-5`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <SectionHeading icon={ImageIcon} detail="Use a built-in photo, paste an image URL, or preview a file from your device.">Preview image & canvas</SectionHeading>
                <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                  {["gallery", "url"].map((tab) => <button key={tab} type="button" onClick={() => setSourceTab(tab)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${sourceTab === tab ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white" : "text-slate-500 dark:text-slate-400"}`}>{tab === "gallery" ? "Gallery" : "Image URL"}</button>)}
                </div>
              </div>
              {sourceTab === "gallery" ? (
                <div className="flex flex-wrap gap-2">
                  {[{ label: "Alpine", value: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1100&q=85" }, { label: "Ocean", value: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1100&q=85" }, { label: "Desert", value: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1100&q=85" }, { label: "Architecture", value: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1100&q=85" }].map((item) => <button type="button" key={item.label} onClick={() => setImageUrl(item.value)} className={`${subtleButton} min-h-9 px-3 py-1.5 text-xs`}>{item.label}</button>)}
                  <button type="button" onClick={() => setImageUrl(`${DEFAULT_IMAGE}&seed=${Math.floor(Math.random() * 1000)}`)} className={`${subtleButton} min-h-9 px-3 py-1.5 text-xs`}><Shuffle className="h-3.5 w-3.5" /> Shuffle</button>
                </div>
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input aria-label="Preview image URL" type="url" value={imageSource.startsWith("blob:") ? "" : imageSource} onChange={(event) => setImageUrl(event.target.value)} placeholder="https://example.com/image.jpg" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" />
                  <button type="button" onClick={() => uploadRef.current?.click()} className={subtleButton}><Upload className="h-4 w-4" /> Upload</button>
                  <input ref={uploadRef} type="file" accept="image/*" onChange={uploadImage} className="hidden" />
                </div>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">Canvas
                  <select aria-label="Canvas background" value={surface} onChange={(event) => setSurface(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-950"><option value="grid">Transparent grid</option><option value="light">White</option><option value="dark">Dark</option><option value="custom">Custom</option></select>
                </label>
                {surface === "custom" ? <input aria-label="Custom canvas color" type="color" value={canvasColor} onChange={(event) => setCanvasColor(event.target.value)} className="h-9 w-11 cursor-pointer rounded-lg border border-slate-200 bg-transparent p-1 dark:border-slate-700" /> : null}
              </div>
            </section>
          </div>

          <aside className="space-y-5">
            <section className={`${panelClass} p-5`}>
              <SectionHeading icon={Sparkles} detail="Start from a shape, then drag its points or type exact coordinates.">Shape library</SectionHeading>
              <button type="button" onClick={() => setPresetOpen((value) => !value)} className="mb-3 flex w-full items-center justify-between text-left text-xs font-semibold text-slate-600 dark:text-slate-300"><span>{activePresetGroup} · {visiblePresets.length} shapes</span><ChevronDown className={`h-4 w-4 transition-transform ${presetOpen ? "rotate-180" : ""}`} /></button>
              {presetOpen ? <>
                <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">{presetGroups.map((group) => <button type="button" key={group} onClick={() => setActivePresetGroup(group)} className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${activePresetGroup === group ? "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"}`}>{group}</button>)}</div>
                <div className="grid grid-cols-3 gap-2">
                  {visiblePresets.map((preset) => <button type="button" key={preset.id} onClick={() => choosePreset(preset)} aria-pressed={kind === "polygon" && presetId === preset.id} className={`rounded-xl border p-2 text-center transition ${kind === "polygon" && presetId === preset.id ? "border-violet-500 bg-violet-50 dark:bg-violet-950/40" : "border-slate-200 hover:border-violet-300 dark:border-slate-700"}`}>
                    <svg viewBox="0 0 100 100" className="mx-auto h-9 w-9 text-violet-600 dark:text-violet-300"><polygon points={preset.points.map((point) => `${point.x},${point.y}`).join(" ")} fill="currentColor" opacity=".82" /></svg>
                    <span className="mt-1 block truncate text-[10px] font-semibold text-slate-600 dark:text-slate-300">{preset.name}</span>
                  </button>)}
                </div>
                <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">Custom path starters</p>
                  <div className="flex flex-wrap gap-1.5">{PATH_PRESETS.map((preset) => <button type="button" key={preset.id} onClick={() => applyPathPreset(preset)} className={`${subtleButton} min-h-8 px-2.5 py-1 text-[11px]`}>{preset.name}</button>)}</div>
                </div>
              </> : null}
            </section>

            <section className={`${panelClass} p-5`}>
              {kind === "polygon" ? <>
                <SectionHeading icon={MoveUpRight} detail="Move the selected vertex, add detail, or transform the whole polygon.">Polygon points</SectionHeading>
                <div className="mb-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-950/70"><span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Vertex {selectedPoint + 1} of {points.length}</span><div className="flex gap-1"><button type="button" onClick={addPoint} aria-label="Add polygon point" className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:text-violet-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"><Plus className="h-4 w-4" /></button><button type="button" onClick={removePoint} aria-label="Remove selected polygon point" className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"><Trash2 className="h-4 w-4" /></button></div></div>
                <div className="grid grid-cols-2 gap-3"><NumberField label="Point X" value={Number(points[selectedPoint]?.x.toFixed(1))} onChange={(value) => updatePoint(selectedPoint, "x", value)} step={0.1} /><NumberField label="Point Y" value={Number(points[selectedPoint]?.y.toFixed(1))} onChange={(value) => updatePoint(selectedPoint, "y", value)} step={0.1} /></div>
                <div className="mt-4 space-y-4"><Field label="Rotation" value={rotation} min={-180} max={180} suffix="°" onChange={setRotation} /><Field label="Horizontal scale" value={scaleX} min={30} max={170} suffix="%" onChange={setScaleX} /><Field label="Vertical scale" value={scaleY} min={30} max={170} suffix="%" onChange={setScaleY} /></div>
                <label className="mt-4 block text-xs font-semibold text-slate-600 dark:text-slate-300">Fill rule
                  <select value={fillRule} onChange={(event) => setFillRule(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"><option value="nonzero">Nonzero</option><option value="evenodd">Even-odd</option></select>
                </label>
                <div className="mt-4 max-h-36 space-y-1 overflow-y-auto rounded-xl border border-slate-100 p-2 dark:border-slate-800">{points.map((point, index) => <button key={index} type="button" onClick={() => setSelectedPoint(index)} className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs ${selectedPoint === index ? "bg-violet-50 text-violet-800 dark:bg-violet-950/50 dark:text-violet-200" : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"}`}><span>Point {String(index + 1).padStart(2, "0")}</span><span className="font-mono">{formatNumber(point.x)}%, {formatNumber(point.y)}%</span></button>)}</div>
              </> : null}

              {kind === "circle" ? <>
                <SectionHeading icon={Circle} detail="Set the circle radius and move its center off-axis for asymmetric masks.">Circle geometry</SectionHeading>
                <div className="space-y-4"><Field label="Radius" value={geometry.circleR} min={1} max={70} onChange={(value) => updateGeometry("circleR", value)} /><Field label="Center X" value={geometry.circleX} onChange={(value) => updateGeometry("circleX", value)} /><Field label="Center Y" value={geometry.circleY} onChange={(value) => updateGeometry("circleY", value)} /></div>
              </> : null}
              {kind === "ellipse" ? <>
                <SectionHeading icon={Circle} detail="Tune horizontal and vertical radii independently, then place the ellipse precisely.">Ellipse geometry</SectionHeading>
                <div className="space-y-4"><Field label="Horizontal radius" value={geometry.ellipseRx} min={1} max={70} onChange={(value) => updateGeometry("ellipseRx", value)} /><Field label="Vertical radius" value={geometry.ellipseRy} min={1} max={70} onChange={(value) => updateGeometry("ellipseRy", value)} /><div className="grid grid-cols-2 gap-3"><NumberField label="Center X" value={geometry.ellipseX} onChange={(value) => updateGeometry("ellipseX", value)} /><NumberField label="Center Y" value={geometry.ellipseY} onChange={(value) => updateGeometry("ellipseY", value)} /></div></div>
              </> : null}
              {kind === "inset" ? <>
                <SectionHeading icon={Layers2} detail="Inset each edge independently and set separate corner radii.">Inset & corners</SectionHeading>
                <div className="grid grid-cols-2 gap-x-4 gap-y-4">{[["top", "Top"], ["right", "Right"], ["bottom", "Bottom"], ["left", "Left"]].map(([key, label]) => <Field key={key} label={label} value={geometry[key]} max={45} onChange={(value) => updateGeometry(key, value)} />)}</div>
                <p className="mb-3 mt-5 text-xs font-semibold text-slate-600 dark:text-slate-300">Corner radius (px)</p>
                <div className="grid grid-cols-2 gap-3">{[["radiusTopLeft", "Top left"], ["radiusTopRight", "Top right"], ["radiusBottomRight", "Bottom right"], ["radiusBottomLeft", "Bottom left"]].map(([key, label]) => <NumberField key={key} label={label} value={geometry[key]} max={200} suffix="px" onChange={(value) => updateGeometry(key, value)} />)}</div>
              </> : null}
              {kind === "path" ? <>
                <SectionHeading icon={Code2} detail="Edit SVG path commands directly. Coordinates are CSS pixels based on your preview size.">Custom path editor</SectionHeading>
                <div className="mb-2 flex flex-wrap gap-1.5">{[["move", "Move"], ["line", "Line"], ["quadratic", "Quad"], ["cubic", "Cubic"], ["arc", "Arc"], ["close", "Close"]].map(([command, label]) => <button type="button" key={command} onClick={() => addPathCommand(command)} className={`${subtleButton} min-h-8 px-2 py-1 text-[11px]`}>{label}</button>)}</div>
                <textarea aria-label="SVG path data" value={pathD} onChange={(event) => setPathD(cleanPath(event.target.value))} spellCheck="false" className="min-h-32 w-full resize-y rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-xs leading-5 text-emerald-200 outline-none focus:border-violet-400 dark:border-slate-700" />
                <p className="mt-2 text-[11px] leading-4 text-slate-500 dark:text-slate-400">Supports M, L, H, V, C, S, Q, T, A and Z commands. Keep coordinates within the preview’s {width} × {height}px canvas for a close visual match.</p>
                <label className="mt-4 block text-xs font-semibold text-slate-600 dark:text-slate-300">Fill rule
                  <select value={fillRule} onChange={(event) => setFillRule(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"><option value="nonzero">Nonzero</option><option value="evenodd">Even-odd</option></select>
                </label>
              </> : null}
            </section>

            <section className={`${panelClass} p-5`}>
              <SectionHeading icon={Layers2} detail="Keep reusable shapes in this browser. They stay on your device.">My shape library</SectionHeading>
              <div className="flex gap-2"><input aria-label="Saved shape name" value={saveName} onChange={(event) => setSaveName(event.target.value)} placeholder="Name this shape" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" /><button type="button" onClick={saveCurrentShape} className={`${primaryButton} min-h-9 px-3 py-1.5`}><Plus className="h-4 w-4" /><span className="hidden sm:inline">Save</span></button></div>
              {savedShapes.length ? <div className="mt-3 max-h-40 space-y-1 overflow-y-auto">{savedShapes.map((saved) => <div key={saved.id} className="flex items-center gap-1.5"><button type="button" onClick={() => loadSavedShape(saved)} className="min-w-0 flex-1 truncate rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800">{saved.name}<span className="ml-2 font-normal text-slate-400">{saved.kind}</span></button><button type="button" onClick={() => setSavedShapes((current) => current.filter((item) => item.id !== saved.id))} aria-label={`Delete ${saved.name}`} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"><Trash2 className="h-3.5 w-3.5" /></button></div>)}</div> : <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">No saved shapes yet. Save a mask to reuse it later.</p>}
            </section>
          </aside>
        </div>

        <section className={`${panelClass} overflow-hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div><h2 className="text-sm font-bold text-slate-900 dark:text-white">Generated code</h2><p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Ready to copy, download, or share with your team.</p></div>
            <div className="flex flex-wrap gap-2"><button type="button" className={subtleButton} onClick={shareLink}><MoveUpRight className="h-4 w-4" /> Share settings</button><button type="button" className={subtleButton} onClick={downloadCode}><Download className="h-4 w-4" /> Download</button><button type="button" className={primaryButton} onClick={copyCode}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? "Copied" : "Copy code"}</button></div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="tablist" aria-label="Code format">{[{ id: "css", label: "CSS" }, { id: "tailwind", label: "Tailwind" }, { id: "svg", label: "SVG" }].map((tab) => <button type="button" key={tab.id} onClick={() => setCodeTab(tab.id)} aria-pressed={codeTab === tab.id} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${codeTab === tab.id ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white" : "text-slate-500 dark:text-slate-400"}`}>{tab.label}</button>)}</div>
            {codeTab === "css" ? <label className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400"><input type="checkbox" checked={includePrefix} onChange={(event) => setIncludePrefix(event.target.checked)} className="accent-violet-600" /> Include WebKit prefix</label> : null}
          </div>
          <pre className="m-5 overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs leading-6 text-emerald-200"><code>{activeCode}</code></pre>
          <div className="px-5 pb-5 text-xs leading-5 text-slate-500 dark:text-slate-400">Tip: polygon coordinates use percentages and resize with the element. CSS <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">path()</code> coordinates use CSS pixels; match the target element’s size for predictable results.</div>
        </section>

        <section className={`${panelClass} p-6 sm:p-8`}>
          <div className="mx-auto max-w-4xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700 dark:bg-violet-950/50 dark:text-violet-300"><Sparkles className="h-3.5 w-3.5" /> CSS design workspace</span>
            <h2 className="mt-4 text-2xl font-black tracking-tight text-slate-950 dark:text-white">Shape images and interfaces with precision</h2>
            <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">The CSS Clip Path Generator turns visual masks into production-ready CSS. Start with a polygon, circle, ellipse, inset, or custom SVG path, then refine the geometry and see every change on the preview canvas. The mask only changes what is painted: the element still occupies its normal rectangular space in the page layout.</p>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {[{ title: "Responsive polygon masks", body: "Polygon vertices are stored as percentages, so the shape follows the element as it grows or shrinks. Drag handles for quick edits or enter exact X and Y coordinates." }, { title: "Native basic shapes", body: "Circle, ellipse, and inset use CSS basic-shape functions. Position centers off-axis, tune independent radii, or set four separate inset edges and corner curves." }, { title: "Custom SVG paths", body: "Create curves with cubic or quadratic segments, arcs, and lines. CSS path() keeps pixel coordinates, which is useful for fixed-size illustrations and highly tailored masks." }].map((item) => <article key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"><h3 className="font-bold text-slate-900 dark:text-white">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{item.body}</p></article>)}
            </div>
            <h3 className="mt-8 text-lg font-bold text-slate-900 dark:text-white">How to use the clip path editor</h3>
            <ol className="mt-3 grid gap-3 sm:grid-cols-2">
              {["Choose a basic shape, polygon preset, or custom path starter.", "Upload an image or select a sample, then set the preview dimensions.", "Drag polygon handles or edit the shape values and path commands.", "Hide guides to inspect the result, then copy CSS, Tailwind, or SVG."].map((step, index) => <li key={step} className="flex gap-3 rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-600 dark:bg-slate-950/60 dark:text-slate-300"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-black text-violet-700 dark:bg-violet-950 dark:text-violet-300">{index + 1}</span>{step}</li>)}
            </ol>
            <h3 className="mt-8 text-lg font-bold text-slate-900 dark:text-white">Clip path questions</h3>
            <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
              {[{ question: "Does clip-path change the element’s size?", answer: "No. A clip path controls which pixels are painted while the element keeps its original layout box. If neighboring content should follow a contour, CSS shape-outside or a different layout structure may be needed." }, { question: "When should I use polygon versus path()?", answer: "Use polygon() for straight edges and responsive percentage-based shapes. Use circle(), ellipse(), and inset() for common geometry. Use path() when you need curves or arcs; path coordinates are fixed CSS pixels rather than percentages." }, { question: "Can I save a shape and return to it later?", answer: "Yes. Save a named shape in My shape library to store its geometry in this browser. Use Share settings to create a link that restores the current shape and editor options." }, { question: "Is my uploaded image sent to a server?", answer: "No. The image file is displayed locally in your browser for preview only. The generated CSS contains the clip-path value, not your uploaded file." }].map((item) => <details key={item.question} className="group py-4"><summary className="cursor-pointer list-none font-semibold text-slate-800 marker:hidden dark:text-slate-100">{item.question}<span className="float-right text-violet-600 transition-transform group-open:rotate-45">+</span></summary><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">{item.answer}</p></details>)}
            </div>
          </div>
        </section>
      </div>
    </ToolPageShell>
  );
}
