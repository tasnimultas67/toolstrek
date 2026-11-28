"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Archive,
  Check,
  Download,
  FileImage,
  ImagePlus,
  LoaderCircle,
  LockKeyhole,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import StudioPage from "./StudioPage";
import { NumberField, PrimaryButton, SelectField, StudioCard, StudioStat } from "./StudioUI";

const MAX_FILE_BYTES = 40 * 1024 * 1024;
const MAX_QUEUE = 30;
const OUTPUTS = {
  jpeg: { label: "JPEG", mime: "image/jpeg", extension: "jpg" },
  png: { label: "PNG", mime: "image/png", extension: "png" },
  webp: { label: "WebP", mime: "image/webp", extension: "webp" },
};
const isHeicFileName = (file) => /\.(heic|heif)$/i.test(file.name) || /image\/(heic|heif)/i.test(file.type || "");
const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
};
const safeSuffix = (value) => value.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-").slice(0, 32);

function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error("The browser could not encode this output format."));
      else if (blob.type !== mime) reject(new Error(`This browser could not create ${mime.split("/")[1].toUpperCase()} output. Try JPEG or PNG.`));
      else resolve(blob);
    }, mime, quality);
  });
}

async function blobToImage(blob) {
  if (typeof createImageBitmap === "function") return createImageBitmap(blob);
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new window.Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not prepare an image preview.")); };
    image.src = url;
  });
}

export default function HeicConverter() {
  const [queue, setQueue] = useState([]);
  const [outputFormat, setOutputFormat] = useState("jpeg");
  const [quality, setQuality] = useState(90);
  const [resizeMode, setResizeMode] = useState("original");
  const [customDimension, setCustomDimension] = useState("2400");
  const [jpegBackground, setJpegBackground] = useState("#ffffff");
  const [filenameSuffix, setFilenameSuffix] = useState("-converted");
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(null);
  const [selectionMessage, setSelectionMessage] = useState("");
  const [batchMessage, setBatchMessage] = useState("");
  const fileInputRef = useRef(null);
  const outputUrlsRef = useRef(new Set());
  const cancelRef = useRef(false);

  const completedCount = queue.filter((item) => item.status === "done").length;
  const failedCount = queue.filter((item) => item.status === "error").length;
  const inputBytes = queue.reduce((total, item) => total + item.file.size, 0);
  const fileLimit = `${MAX_FILE_BYTES / 1024 / 1024} MB per photo · ${MAX_QUEUE} photos per batch`;

  const makeObjectUrl = (blob) => {
    const url = URL.createObjectURL(blob);
    outputUrlsRef.current.add(url);
    return url;
  };
  const releaseObjectUrl = (url) => {
    if (!url || !outputUrlsRef.current.has(url)) return;
    URL.revokeObjectURL(url);
    outputUrlsRef.current.delete(url);
  };

  useEffect(() => () => {
    cancelRef.current = true;
    outputUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    outputUrlsRef.current.clear();
  }, []);

  const addFiles = (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const accepted = [];
    const rejected = [];
    for (const file of files) {
      if (!isHeicFileName(file)) { rejected.push(`${file.name}: choose a .heic or .heif photo.`); continue; }
      if (file.size > MAX_FILE_BYTES) { rejected.push(`${file.name}: larger than ${formatBytes(MAX_FILE_BYTES)}.`); continue; }
      accepted.push(file);
    }
    const existing = new Set(queue.map((item) => `${item.file.name}:${item.file.size}:${item.file.lastModified}`));
    const unique = accepted.filter((file) => {
      const key = `${file.name}:${file.size}:${file.lastModified}`;
      if (existing.has(key)) return false;
      existing.add(key);
      return true;
    });
    const additions = unique.slice(0, Math.max(0, MAX_QUEUE - queue.length)).map((file, index) => ({
      id: `${file.name}:${file.size}:${file.lastModified}:${Date.now()}:${index}`,
      file,
      status: "ready",
      output: null,
    }));
    if (accepted.length > additions.length) rejected.push(`Some photos were skipped because they were duplicates or the ${MAX_QUEUE}-photo batch limit was reached.`);
    if (additions.length) setQueue((current) => [...current, ...additions]);
    setSelectionMessage(rejected.join(" "));
    setBatchMessage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (id) => {
    const item = queue.find((entry) => entry.id === id);
    releaseObjectUrl(item?.output?.previewUrl);
    setQueue((current) => current.filter((entry) => entry.id !== id));
  };

  const clearQueue = () => {
    queue.forEach((item) => releaseObjectUrl(item.output?.previewUrl));
    setQueue([]);
    setSelectionMessage("");
    setBatchMessage("");
    setProgress(null);
  };

  const convertAll = async () => {
    if (!queue.length || isProcessing) return;
    const format = OUTPUTS[outputFormat];
    const suffix = safeSuffix(filenameSuffix.trim());
    const maxDimension = resizeMode === "original"
      ? null
      : resizeMode === "custom"
        ? Math.max(256, Math.min(12000, Number(customDimension) || 2400))
        : Number(resizeMode);
    cancelRef.current = false;
    setIsProcessing(true);
    setBatchMessage("");
    setProgress({ completed: 0, total: queue.length });

    try {
      const { heicTo, isHeic } = await import("heic-to");
      for (let index = 0; index < queue.length; index += 1) {
        if (cancelRef.current) break;
        const item = queue[index];
        releaseObjectUrl(item.output?.previewUrl);
        setQueue((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: "processing", output: null, error: "" } : entry));
        let bitmap;
        let canvas;
        try {
          if (!(await isHeic(item.file))) throw new Error("The file contents are not a supported HEIC/HEIF photo.");
          const decodedBlob = await heicTo({ blob: item.file, type: "image/png" });
          bitmap = await blobToImage(decodedBlob);
          const sourceWidth = bitmap.width;
          const sourceHeight = bitmap.height;
          const scale = maxDimension ? Math.min(1, maxDimension / Math.max(sourceWidth, sourceHeight)) : 1;
          const width = Math.max(1, Math.round(sourceWidth * scale));
          const height = Math.max(1, Math.round(sourceHeight * scale));
          canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const context = canvas.getContext("2d", { alpha: outputFormat !== "jpeg" });
          if (!context) throw new Error("Your browser could not start the image encoder.");
          if (outputFormat === "jpeg") {
            context.fillStyle = jpegBackground;
            context.fillRect(0, 0, width, height);
          }
          context.drawImage(bitmap, 0, 0, width, height);
          const blob = await canvasToBlob(canvas, format.mime, outputFormat === "png" ? undefined : quality / 100);
          const duplicates = queue.filter((entry) => entry.file.name === item.file.name).length > 1;
          const duplicateIndex = queue.slice(0, index + 1).filter((entry) => entry.file.name === item.file.name).length;
          const baseName = item.file.name.replace(/\.(heic|heif)$/i, "");
          const uniquePart = duplicates ? `-${duplicateIndex}` : "";
          const outputName = `${baseName}${suffix}${uniquePart}.${format.extension}`;
          const previewUrl = makeObjectUrl(blob);
          setQueue((current) => current.map((entry) => entry.id === item.id ? {
            ...entry,
            status: "done",
            error: "",
            output: { blob, previewUrl, outputName, format: format.label, width, height, sourceWidth, sourceHeight },
          } : entry));
        } catch (error) {
          const message = error instanceof Error ? error.message : "This photo could not be converted.";
          setQueue((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: "error", error: message } : entry));
        } finally {
          bitmap?.close?.();
          if (canvas) { canvas.width = 0; canvas.height = 0; }
          setProgress({ completed: index + 1, total: queue.length });
        }
      }
      if (cancelRef.current) setBatchMessage("Batch stopped after the current photo finished.");
      else setBatchMessage("Batch conversion finished. Download any photo or export all completed files as a ZIP.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "The HEIC decoder could not be loaded.";
      setBatchMessage(`Could not load the browser decoder. ${message}`);
      setQueue((current) => current.map((item) => item.status === "processing" ? { ...item, status: "error", error: "Decoder failed to load." } : item));
    } finally {
      setIsProcessing(false);
      cancelRef.current = false;
    }
  };

  const downloadOne = (item) => {
    if (!item.output) return;
    const anchor = document.createElement("a");
    anchor.href = item.output.previewUrl;
    anchor.download = item.output.outputName;
    anchor.click();
  };

  const downloadZip = async () => {
    const done = queue.filter((item) => item.output);
    if (!done.length) return;
    setBatchMessage("Preparing your ZIP archive…");
    try {
      const JSZip = (await import("jszip")).default;
      const archive = new JSZip();
      done.forEach((item) => archive.file(item.output.outputName, item.output.blob));
      const blob = await archive.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "heic-converted-photos.zip";
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setBatchMessage(`${done.length} converted ${done.length === 1 ? "photo" : "photos"} downloaded in a ZIP archive.`);
    } catch (error) {
      setBatchMessage(error instanceof Error ? `Could not create ZIP: ${error.message}` : "Could not create the ZIP archive.");
    }
  };

  const outputSummary = `${completedCount} / ${queue.length} ready`;

  return (
    <StudioPage
      title="HEIC Converter"
      description="Convert HEIC and HEIF photos to JPEG, PNG, or WebP. Tune quality, resize large images, batch-process photos, and download a ZIP — right in your browser."
      category="Media"
      href="/tools/heic-converter"
      icon={FileImage}
      badge="Private Image Conversion Studio"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Queued photos" value={queue.length} icon={FileImage} />
        <StudioStat label="Converted" value={completedCount} icon={Check} />
        <StudioStat label="Needs attention" value={failedCount} icon={AlertCircle} />
        <StudioStat label="Source size" value={formatBytes(inputBytes)} icon={LockKeyhole} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-7">
          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Add HEIC / HEIF photos</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Drop one photo or a batch. Conversion and export stay on this device.</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"><ShieldCheck className="mr-1 inline h-4 w-4" />No uploads</span></div>
            <div onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false); }} onDrop={(event) => { event.preventDefault(); setIsDragging(false); if (!isProcessing) addFiles(event.dataTransfer.files); }} className={`relative rounded-2xl border-2 border-dashed p-7 text-center transition sm:p-10 ${isDragging ? "border-purple-400 bg-purple-50 dark:bg-purple-950/30" : "border-slate-300 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-950/50"}`}>
              <input ref={fileInputRef} id="heic-file-input" type="file" multiple accept=".heic,.heif,image/heic,image/heif,image/heic-sequence,image/heif-sequence" disabled={isProcessing || queue.length >= MAX_QUEUE} onChange={(event) => addFiles(event.target.files)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed" aria-label="Choose HEIC or HEIF photos" />
              <div className="pointer-events-none flex flex-col items-center"><div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"><ImagePlus className="h-6 w-6" /></div><div className="text-base font-extrabold text-slate-900 dark:text-white">Drop HEIC photos here</div><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">or click to browse from your device</p><p className="mt-3 text-xs text-slate-400">{fileLimit}</p></div>
            </div>
            {selectionMessage && <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">{selectionMessage}</p>}
            {queue.length > 0 && <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{queue.length} selected · {outputSummary}</span><button type="button" onClick={clearQueue} disabled={isProcessing} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-40 dark:hover:bg-rose-950/30"><Trash2 className="h-3.5 w-3.5" /> Clear all</button></div>}
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Settings2 className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Output settings</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Set the format, compression quality, dimensions, and file-name suffix for this batch.</p></div></div>
            <fieldset disabled={isProcessing} className="grid gap-4 sm:grid-cols-2">
              <SelectField id="heic-output-format" label="Convert to" value={outputFormat} onChange={setOutputFormat} options={Object.entries(OUTPUTS).map(([value, item]) => ({ value, label: item.label }))} />
              <SelectField id="heic-resize" label="Maximum dimension" value={resizeMode} onChange={setResizeMode} options={[{ value: "original", label: "Keep original dimensions" }, { value: "2048", label: "Fit within 2,048 px" }, { value: "1600", label: "Fit within 1,600 px" }, { value: "1280", label: "Fit within 1,280 px" }, { value: "custom", label: "Custom maximum" }]} />
              {resizeMode === "custom" && <NumberField id="heic-custom-dimension" label="Custom maximum edge" min="256" max="12000" step="100" unit="px" value={customDimension} onChange={setCustomDimension} help="The longer edge is capped at this size; smaller photos are never enlarged." />}
              <div><label htmlFor="heic-filename-suffix" className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Filename suffix</label><input id="heic-filename-suffix" type="text" maxLength={32} value={filenameSuffix} onChange={(event) => setFilenameSuffix(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="-converted" /></div>
              {outputFormat !== "png" && <div><label htmlFor="heic-quality" className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"><span>Compression quality</span><span className="text-purple-700 dark:text-purple-300">{quality}%</span></label><input id="heic-quality" type="range" min="40" max="100" step="1" value={quality} onChange={(event) => setQuality(Number(event.target.value))} className="w-full accent-purple-600" /><div className="mt-1 flex justify-between text-[11px] text-slate-400"><span>Smaller file</span><span>Higher detail</span></div></div>}
              {outputFormat === "jpeg" && <div><label htmlFor="heic-jpeg-background" className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">JPEG background for transparency</label><div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-950"><input id="heic-jpeg-background" type="color" value={jpegBackground} onChange={(event) => setJpegBackground(event.target.value)} className="h-8 w-10 cursor-pointer rounded-md border-0 bg-transparent" /><span className="font-mono text-xs text-slate-500 dark:text-slate-400">{jpegBackground.toUpperCase()}</span></div></div>}
            </fieldset>
            {outputFormat === "jpeg" && <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500 dark:bg-slate-950 dark:text-slate-400">JPEG does not support transparency, so transparent areas use the background color above. PNG preserves transparency.</p>}
            <div className="mt-5 flex flex-wrap gap-2">
              <PrimaryButton onClick={convertAll} disabled={!queue.length || isProcessing} className="min-w-40">{isProcessing ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Converting…</> : <><RotateCcw className="h-4 w-4" /> Convert {queue.length} {queue.length === 1 ? "photo" : "photos"}</>}</PrimaryButton>
              {isProcessing && <button type="button" onClick={() => { cancelRef.current = true; }} className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-300 dark:hover:bg-rose-950/30"><X className="h-4 w-4" /> Stop after current</button>}
            </div>
            {isProcessing && progress && <div className="mt-4"><div className="mb-1.5 flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400"><span>Processing one photo at a time</span><span>{Math.min(progress.completed + 1, progress.total)} / {progress.total}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all" style={{ width: `${Math.min(100, (progress.completed / progress.total) * 100)}%` }} /></div></div>}
            {batchMessage && <p role="status" className="mt-3 rounded-xl bg-purple-50 p-3 text-xs leading-5 text-purple-800 dark:bg-purple-950/30 dark:text-purple-200">{batchMessage}</p>}
          </StudioCard>

          {queue.length > 0 && <StudioCard className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Conversion queue</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Photos are decoded sequentially to limit memory use.</p></div><button type="button" onClick={downloadZip} disabled={completedCount === 0 || isProcessing} className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-bold text-purple-800 transition hover:bg-purple-100 disabled:opacity-40 dark:border-purple-900 dark:bg-purple-950/30 dark:text-purple-200"><Archive className="h-4 w-4" /> Download ZIP</button></div>
            <div className="space-y-3">{queue.map((item) => <article key={item.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-3 sm:flex-row sm:items-center dark:border-slate-800">
              <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-20 dark:bg-slate-950">{item.output?.previewUrl ? <Image src={item.output.previewUrl} alt={`Converted preview of ${item.file.name}`} fill unoptimized sizes="80px" className="object-cover" /> : <div className="flex h-full items-center justify-center">{item.status === "processing" ? <LoaderCircle className="h-6 w-6 animate-spin text-purple-500" /> : item.status === "error" ? <AlertCircle className="h-6 w-6 text-rose-500" /> : <FileImage className="h-6 w-6 text-slate-300" />}</div>}</div>
              <div className="min-w-0 flex-1"><div className="truncate text-sm font-bold text-slate-900 dark:text-white">{item.file.name}</div><div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400"><span>{formatBytes(item.file.size)}</span>{item.output && <><span>→ {item.output.format}</span><span>{item.output.width} × {item.output.height}</span><span>{formatBytes(item.output.blob.size)}</span></>}</div>{item.error && <p role="alert" className="mt-1 text-xs leading-5 text-rose-600 dark:text-rose-300">{item.error}</p>}{item.output && <p className="mt-1 truncate text-[11px] text-slate-400">{item.output.outputName}</p>}</div>
              <div className="flex shrink-0 items-center gap-2">{item.status === "done" ? <><span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600"><Check className="h-4 w-4" />Done</span><button type="button" onClick={() => downloadOne(item)} className="rounded-lg p-2 text-purple-700 hover:bg-purple-50 dark:text-purple-300 dark:hover:bg-purple-950/30" aria-label={`Download ${item.output.outputName}`}><Download className="h-4 w-4" /></button></> : item.status === "processing" ? <span className="text-xs font-semibold text-purple-600">Converting</span> : item.status === "error" ? <span className="text-xs font-bold text-rose-600">Failed</span> : <span className="text-xs font-semibold text-slate-400">Ready</span>}{!isProcessing && <button type="button" onClick={() => removeFile(item.id)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30" aria-label={`Remove ${item.file.name}`}><Trash2 className="h-4 w-4" /></button>}</div>
            </article>)}</div>
          </StudioCard>}
        </div>

        <div className="space-y-5 xl:col-span-5">
          <StudioCard className="overflow-hidden">
            <div className="bg-gradient-to-br from-purple-700 to-indigo-700 p-5 text-white sm:p-6"><div className="text-xs font-bold uppercase tracking-wider text-purple-100">Ready for sharing</div><div className="mt-2 text-3xl font-extrabold">HEIC → {OUTPUTS[outputFormat].label}</div><p className="mt-2 text-sm leading-6 text-purple-100">A compatibility-friendly copy of your photo, made with your chosen size and quality.</p></div>
            <div className="space-y-3 p-5 sm:p-6"><div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/20"><LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /><p className="text-xs leading-5 text-emerald-800 dark:text-emerald-200">Your photos are decoded in the browser and are not uploaded. Canvas exports strip the source metadata, including GPS coordinates.</p></div><div className="grid grid-cols-2 gap-3 text-xs"><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><div className="text-slate-400">Source photos</div><div className="mt-1 font-bold text-slate-900 dark:text-white">HEIC / HEIF</div></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><div className="text-slate-400">Batch status</div><div className="mt-1 font-bold text-slate-900 dark:text-white">{queue.length ? outputSummary : "Ready for photos"}</div></div></div></div>
          </StudioCard>
          <StudioCard className="p-5 sm:p-6"><h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">How conversion works</h2><ol className="space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300"><li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 text-xs font-extrabold text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">1</span><span>Select HEIC/HEIF photos from your device.</span></li><li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 text-xs font-extrabold text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">2</span><span>Choose an output format, resize limit, and quality.</span></li><li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 text-xs font-extrabold text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">3</span><span>Convert individually or save the finished batch as a ZIP.</span></li></ol><div className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-400 dark:border-slate-800">HEIC decoding powered by <a href="https://github.com/hoppergee/heic-to" target="_blank" rel="noreferrer" className="font-semibold text-purple-700 underline dark:text-purple-300">heic-to</a> (LGPL-3.0).</div></StudioCard>
        </div>
      </div>
    </StudioPage>
  );
}
