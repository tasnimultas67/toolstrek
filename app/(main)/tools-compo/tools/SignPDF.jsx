"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDownToLine, ArrowLeft, ArrowRight, FileSignature, ImagePlus, LoaderCircle, PenLine, RotateCcw, ShieldCheck, Type } from "lucide-react";
import StudioPage from "./StudioPage";
import { GeoNumber, GeoSelect, GeoToggle } from "./geo-physics/GeoPhysicsFields";
import { STUDIO_FIELD, STUDIO_LABEL, StudioCard, StudioStat } from "./StudioUI";

const MAX_FILE_SIZE = 120 * 1024 * 1024;
const PDF_WORKER = "pdfjs-dist/legacy/build/pdf.worker.min.mjs";
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const colorFromHex = (hex, rgb) => {
  const value = String(hex).replace("#", "");
  return rgb(parseInt(value.slice(0, 2), 16) / 255, parseInt(value.slice(2, 4), 16) / 255, parseInt(value.slice(4, 6), 16) / 255);
};
const downloadBlob = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = name; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
function SignatureTextField({ id, label, value, onChange, placeholder }) {
  return <label htmlFor={id} className="block"><span className={STUDIO_LABEL}>{label}</span><input id={id} type="text" maxLength={120} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={STUDIO_FIELD} /></label>;
}

export default function SignPDF() {
  const [file, setFile] = useState(null);
  const [pdfBytes, setPdfBytes] = useState(null);
  const [pdfDocument, setPdfDocument] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [signatureMode, setSignatureMode] = useState("draw");
  const [signatureData, setSignatureData] = useState("");
  const [typedName, setTypedName] = useState("");
  const [signerName, setSignerName] = useState("");
  const [reason, setReason] = useState("");
  const [location, setLocation] = useState("");
  const [fontStyle, setFontStyle] = useState("cursive");
  const [signatureColor, setSignatureColor] = useState("#25335f");
  const [strokeWidth, setStrokeWidth] = useState("4");
  const [signatureWidth, setSignatureWidth] = useState("32");
  const [positionX, setPositionX] = useState("62");
  const [positionY, setPositionY] = useState("76");
  const [opacity, setOpacity] = useState("0.94");
  const [applyAllPages, setApplyAllPages] = useState(false);
  const [includeDetails, setIncludeDetails] = useState(false);
  const [outputName, setOutputName] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [renderError, setRenderError] = useState("");
  const [pageSize, setPageSize] = useState({ width: 1, height: 1 });
  const pdfCanvasRef = useRef(null);
  const signatureCanvasRef = useRef(null);
  const pdfStageRef = useRef(null);
  const isDrawingRef = useRef(false);
  const dragRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!pdfBytes) return undefined;
    let cancelled = false;
    let task;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(PDF_WORKER, import.meta.url).toString();
        task = pdfjs.getDocument({ data: pdfBytes.slice(), useWorkerFetch: false, isEvalSupported: false });
        const documentProxy = await task.promise;
        if (cancelled) { documentProxy.destroy?.(); return; }
        setPdfDocument(documentProxy); setPageCount(documentProxy.numPages);
      } catch (loadError) {
        if (!cancelled) setError(/password/i.test(loadError?.message || "") ? "This PDF is password protected. Unlock it first, then upload the unlocked copy." : loadError?.message || "We couldn't open this PDF. Try another file.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; task?.destroy?.(); };
  }, [pdfBytes]);

  useEffect(() => {
    if (!pdfDocument || !pdfCanvasRef.current) return undefined;
    let cancelled = false;
    let renderTask;
    (async () => {
      try {
        const page = await pdfDocument.getPage(pageNumber);
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(1.6, 960 / base.width) });
        const canvas = pdfCanvasRef.current;
        const context = canvas?.getContext("2d", { alpha: false });
        if (!canvas || !context || cancelled) return;
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
        setPageSize({ width: base.width, height: base.height });
        context.fillStyle = "#ffffff"; context.fillRect(0, 0, canvas.width, canvas.height);
        renderTask = page.render({ canvasContext: context, viewport });
        await renderTask.promise;
      } catch (renderError) {
        if (!cancelled) setRenderError(renderError?.message || "The page preview could not be rendered.");
      }
    })();
    return () => { cancelled = true; renderTask?.cancel?.(); };
  }, [pdfDocument, pageNumber]);

  const renderTypedSignature = (name, font, color) => {
    const canvas = signatureCanvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (!name.trim()) { setSignatureData(""); return; }
    context.save(); context.fillStyle = color; context.textAlign = "center"; context.textBaseline = "middle";
    context.font = `italic 112px ${font}`;
    context.fillText(name.trim().slice(0, 60), canvas.width / 2, canvas.height / 2, canvas.width - 80);
    context.restore(); setSignatureData(canvas.toDataURL("image/png"));
  };

  const changeSignatureText = (value) => {
    setTypedName(value);
    renderTypedSignature(value, fontStyle, signatureColor);
  };
  const changeSignatureFont = (value) => {
    setFontStyle(value);
    if (signatureMode === "type") renderTypedSignature(typedName, value, signatureColor);
  };
  const changeSignatureColor = (value) => {
    setSignatureColor(value);
    if (signatureMode === "type") renderTypedSignature(typedName, fontStyle, value);
  };

  const reset = useCallback(() => {
    pdfDocument?.destroy?.();
    setFile(null); setPdfBytes(null); setPdfDocument(null); setPageCount(0); setPageNumber(1); setOutputName(""); setError(""); setRenderError(""); setLoading(false);
  }, [pdfDocument]);

  const handleFile = async (nextFile) => {
    if (!nextFile) return;
    if (nextFile.type !== "application/pdf" && !/\.pdf$/i.test(nextFile.name)) { setError("Choose a PDF file to add a signature."); return; }
    if (nextFile.size > MAX_FILE_SIZE) { setError("This PDF is larger than 120 MB. Choose a smaller file for a smooth browser preview."); return; }
    setLoading(true); setError(""); setRenderError(""); setPdfDocument(null); setPageCount(0); setPageNumber(1); setFile(nextFile); setOutputName(nextFile.name.replace(/\.pdf$/i, "") + "-signed.pdf");
    try { setPdfBytes(new Uint8Array(await nextFile.arrayBuffer())); } catch { setError("The PDF could not be read. Try saving it again and re-uploading it."); setLoading(false); }
  };

  const updatePositionFromPointer = (event) => {
    if (!dragRef.current || !pdfStageRef.current) return;
    const rect = pdfStageRef.current.getBoundingClientRect();
    const deltaX = (event.clientX - dragRef.current.startX) / rect.width * 100;
    const deltaY = (event.clientY - dragRef.current.startY) / rect.height * 100;
    setPositionX(String(Math.round(clamp(dragRef.current.x + deltaX, 0, 100 - Number(signatureWidth)))));
    setPositionY(String(Math.round(clamp(dragRef.current.y + deltaY, 0, 95))));
  };

  const handleDrawStart = (event) => {
    const canvas = signatureCanvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    event.preventDefault(); canvas.setPointerCapture(event.pointerId);
    context.clearRect(0, 0, canvas.width, canvas.height); context.strokeStyle = signatureColor; context.lineWidth = Number(strokeWidth) * (canvas.width / canvas.clientWidth); context.lineCap = "round"; context.lineJoin = "round"; context.beginPath();
    const rect = canvas.getBoundingClientRect(); context.moveTo((event.clientX - rect.left) * canvas.width / rect.width, (event.clientY - rect.top) * canvas.height / rect.height); isDrawingRef.current = true;
  };
  const handleDrawMove = (event) => {
    if (!isDrawingRef.current) return;
    const canvas = signatureCanvasRef.current; const context = canvas?.getContext("2d"); if (!canvas || !context) return;
    const rect = canvas.getBoundingClientRect(); context.lineTo((event.clientX - rect.left) * canvas.width / rect.width, (event.clientY - rect.top) * canvas.height / rect.height); context.stroke();
  };
  const handleDrawEnd = () => {
    if (!isDrawingRef.current) return; isDrawingRef.current = false;
    const canvas = signatureCanvasRef.current; if (canvas) setSignatureData(canvas.toDataURL("image/png"));
  };
  const clearSignature = () => {
    const canvas = signatureCanvasRef.current; const context = canvas?.getContext("2d");
    if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureData("");
  };
  const uploadSignature = async (imageFile) => {
    if (!imageFile) return;
    if (!/^image\/(png|jpeg|webp)$/.test(imageFile.type)) { setError("Upload a PNG, JPEG, or WebP signature image."); return; }
    if (imageFile.size > 8 * 1024 * 1024) { setError("Signature images must be smaller than 8 MB."); return; }
    try {
      const image = new Image(); const url = URL.createObjectURL(imageFile);
      image.onload = () => {
        const canvas = signatureCanvasRef.current; const context = canvas?.getContext("2d");
        if (canvas && context) {
          context.clearRect(0, 0, canvas.width, canvas.height);
          const scale = Math.min((canvas.width - 90) / image.width, (canvas.height - 60) / image.height);
          const width = image.width * scale; const height = image.height * scale;
          context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
          setSignatureData(canvas.toDataURL("image/png"));
        }
        URL.revokeObjectURL(url);
      };
      image.onerror = () => { URL.revokeObjectURL(url); setError("The signature image could not be opened."); };
      image.src = url;
    } catch { setError("The signature image could not be processed."); }
  };

  const addSignature = async () => {
    if (!pdfBytes || !signatureData || busy) return;
    setBusy(true); setError("");
    try {
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const doc = await PDFDocument.load(pdfBytes);
      const pages = doc.getPages();
      if (!pages.length) throw new Error("This PDF has no pages to sign.");
      const base64 = signatureData.split(",")[1];
      const signatureBytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
      const signatureImage = await doc.embedPng(signatureBytes);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const selectedPages = applyAllPages ? pages : [pages[pageNumber - 1]].filter(Boolean);
      const textInk = colorFromHex("#344054", rgb);
      for (const page of selectedPages) {
        const size = page.getSize();
        const imageWidth = size.width * clamp(Number(signatureWidth) || 32, 8, 75) / 100;
        const imageHeight = imageWidth * signatureImage.height / signatureImage.width;
        const x = size.width * clamp(Number(positionX) || 0, 0, 100) / 100;
        const top = size.height * clamp(Number(positionY) || 0, 0, 100) / 100;
        const y = size.height - top - imageHeight;
        page.drawImage(signatureImage, { x: clamp(x, 0, Math.max(0, size.width - imageWidth)), y: clamp(y, 0, Math.max(0, size.height - imageHeight)), width: imageWidth, height: imageHeight, opacity: clamp(Number(opacity) || 0.94, 0.1, 1) });
        if (includeDetails) {
          const details = [signerName.trim(), reason.trim(), location.trim(), new Date().toLocaleDateString() ].filter(Boolean);
          details.forEach((text, index) => page.drawText(text.slice(0, 120), { x: clamp(x, 0, Math.max(0, size.width - imageWidth)), y: clamp(y - 12 - index * 11, 0, Math.max(0, size.height - 8)), size: 8, font, color: textInk }));
        }
      }
      doc.setProducer("ToolsTrek Sign PDF · client-side visual signature");
      if (signerName.trim()) doc.setAuthor(signerName.trim().slice(0, 120));
      const blob = new Blob([await doc.save()], { type: "application/pdf" });
      const safeName = (outputName.trim() || "signed-document.pdf").replace(/[\\/:*?\"<>|]+/g, "-");
      downloadBlob(blob, safeName.toLowerCase().endsWith(".pdf") ? safeName : `${safeName}.pdf`);
    } catch (signError) {
      setError(/encrypted|password/i.test(signError?.message || "") ? "This PDF is encrypted. Unlock it first, then upload the unlocked copy." : signError?.message || "The signature could not be added. Try another PDF.");
    } finally { setBusy(false); }
  };

  const signatureHeightPercent = signatureData && pageSize.width > 0 ? Number(signatureWidth) * (320 / 1200) * (pageSize.width / pageSize.height) : 0;
  const signatureStyle = { left: `${clamp(Number(positionX) || 0, 0, 100 - Number(signatureWidth))}%`, top: `${clamp(Number(positionY) || 0, 0, 100 - signatureHeightPercent)}%`, width: `${clamp(Number(signatureWidth) || 32, 8, 75)}%`, opacity: clamp(Number(opacity) || 0.94, 0.1, 1), touchAction: "none" };

  return <StudioPage title="Sign PDF" description="Place a polished visual e-signature on a PDF. Draw it, type a script-style name, or upload an image, then position it on the page before exporting." category="PDF" href="/tools/sign-pdf" icon={FileSignature} badge="PDF Signature Studio">
    <div className="grid gap-3 sm:grid-cols-3"><StudioStat label="Document pages" value={pdfDocument ? pageCount : "—"} icon={FileSignature} /><StudioStat label="Signature source" value={!signatureData ? "Not set" : signatureMode === "draw" ? "Drawn" : signatureMode === "type" ? "Typed" : "Uploaded"} icon={signatureMode === "type" ? Type : PenLine} /><StudioStat label="Placement" value={applyAllPages ? "Every page" : `Page ${pageNumber}`} icon={ShieldCheck} /></div>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,.78fr)_minmax(0,1.22fr)]">
      <div className="space-y-5">
        <StudioCard className="p-5 sm:p-6"><div className="flex items-start gap-3"><span className="rounded-xl bg-purple-100 p-2.5 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><FileSignature className="h-5 w-5" /></span><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Document & signature</h2><p className="mt-1 text-sm leading-5 text-slate-500">Your PDF and signature image remain in this browser tab.</p></div></div>
          {!file ? <div className="mt-5 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 text-center dark:border-slate-700 dark:bg-slate-950/50"><input ref={inputRef} className="sr-only" type="file" accept="application/pdf,.pdf" onChange={(event) => { const next = event.target.files?.[0]; event.target.value = ""; handleFile(next); }} /><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><FileSignature className="h-6 w-6" /></div><h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">Choose a PDF to sign</h3><p className="mt-1 text-xs leading-5 text-slate-500">PDF only · up to 120 MB · processed locally</p><button type="button" onClick={() => inputRef.current?.click()} className="mt-4 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-purple-800">Select PDF</button></div> : <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"><FileSignature className="h-5 w-5 shrink-0 text-purple-600" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-900 dark:text-white">{file.name}</p><p className="text-xs text-slate-500">{(file.size / 1048576).toFixed(1)} MB · {pageCount || "—"} pages</p></div><button type="button" onClick={reset} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300">Remove</button></div>}
          {loading && <p role="status" className="mt-3 flex items-center gap-2 text-xs font-semibold text-purple-700 dark:text-purple-300"><LoaderCircle className="h-4 w-4 animate-spin" />Opening document and preparing the preview…</p>}
          <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800"><h3 className="text-sm font-bold text-slate-900 dark:text-white">Signature source</h3><div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">{[["draw", "Draw", PenLine], ["type", "Type", Type], ["upload", "Upload", ImagePlus]].map(([key, label, Icon]) => <button key={key} type="button" onClick={() => { if (key !== signatureMode) { clearSignature(); if (key === "type" && typedName.trim()) renderTypedSignature(typedName, fontStyle, signatureColor); } setSignatureMode(key); setError(""); }} aria-pressed={signatureMode === key} className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold ${signatureMode === key ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500"}`}><Icon className="h-3.5 w-3.5" />{label}</button>)}</div>
            <canvas ref={signatureCanvasRef} width="1200" height="320" className={`${signatureMode === "upload" ? "hidden" : "mt-3 block"} h-28 w-full rounded-xl border border-slate-200 bg-white touch-none dark:border-slate-700`} aria-label="Signature drawing pad" onPointerDown={signatureMode === "draw" ? handleDrawStart : undefined} onPointerMove={signatureMode === "draw" ? handleDrawMove : undefined} onPointerUp={signatureMode === "draw" ? handleDrawEnd : undefined} onPointerCancel={signatureMode === "draw" ? handleDrawEnd : undefined} />
            {signatureMode === "draw" && <p className="mt-2 text-xs text-slate-500">Sign with a mouse, stylus, or finger. Clear and redraw any time.</p>}
            {signatureMode === "type" && <div className="mt-3 grid gap-3 sm:grid-cols-2"><SignatureTextField id="sign-typed-name" label="Name to sign" value={typedName} onChange={changeSignatureText} placeholder="Type your name" /><GeoSelect id="sign-font-style" label="Script style" value={fontStyle} onChange={changeSignatureFont} options={[["cursive", "Cursive"], ["Brush Script MT, cursive", "Brush Script"], ["Segoe Script, cursive", "Calligraphy"], ["serif", "Classic italic"]]} /></div>}
            {signatureMode === "upload" && <div className="mt-3"><label className="block"><span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Signature image</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { const image = event.target.files?.[0]; event.target.value = ""; uploadSignature(image); }} className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-purple-50 file:px-3 file:py-2 file:text-xs file:font-bold file:text-purple-700 dark:text-slate-300 dark:file:bg-purple-950/40 dark:file:text-purple-200" /></label><p className="mt-2 text-xs text-slate-500">Transparent PNGs work best. JPEG and WebP are normalized to PNG in your browser.</p></div>}
            <div className="mt-3 flex items-center justify-between gap-3">{signatureMode !== "upload" && <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">Ink color <input type="color" aria-label="Signature ink color" value={signatureColor} onChange={(event) => changeSignatureColor(event.target.value)} className="h-9 w-11 cursor-pointer rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900" /></label>}{signatureMode === "draw" && <GeoSelect id="sign-pen-width" label="Pen width" value={strokeWidth} onChange={setStrokeWidth} options={[["2", "Fine"], ["4", "Regular"], ["7", "Bold"], ["10", "Heavy"]]} />}{signatureData && <button type="button" onClick={clearSignature} className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-rose-600"><RotateCcw className="h-3.5 w-3.5" />Clear</button>}</div>
          </div>
        </StudioCard>
        <StudioCard className="p-5"><div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-purple-600" /><h2 className="text-sm font-bold text-slate-900 dark:text-white">Placement & export</h2></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><GeoSelect id="sign-page" label="Place on page" value={String(pageNumber)} onChange={(value) => setPageNumber(Number(value))} options={Array.from({ length: Math.max(1, Math.min(pageCount, 250)) }, (_, index) => [String(index + 1), pdfDocument ? `Page ${index + 1}` : "Upload a PDF first"])} /><GeoNumber id="sign-width" label="Signature width" value={signatureWidth} onChange={setSignatureWidth} unit="%" min="8" max="75" step="1" /><GeoNumber id="sign-x" label="Horizontal position" value={positionX} onChange={setPositionX} unit="%" min="0" max="100" step="1" /><GeoNumber id="sign-y" label="Vertical position" value={positionY} onChange={setPositionY} unit="%" min="0" max="100" step="1" /><GeoNumber id="sign-opacity" label="Ink opacity" value={opacity} onChange={setOpacity} min="0.1" max="1" step="0.05" /></div><div className="mt-3"><GeoToggle checked={applyAllPages} onChange={setApplyAllPages} label="Repeat this placement on every page" description="Uses the same proportional position on every page, even if page sizes differ." /></div><div className="mt-3"><GeoToggle checked={includeDetails} onChange={setIncludeDetails} label="Add a signer detail line" description="Optionally print the signer name, reason, location, and date below the signature." /></div>{includeDetails && <div className="mt-3 grid gap-3 sm:grid-cols-2"><SignatureTextField id="sign-signer-name" label="Signer name" value={signerName} onChange={setSignerName} placeholder="Your name" /><SignatureTextField id="sign-reason" label="Reason" value={reason} onChange={setReason} placeholder="Reviewed, approved…" /><SignatureTextField id="sign-location" label="Location" value={location} onChange={setLocation} placeholder="City or office" /></div>}<label className="mt-4 block"><span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Output filename</span><input value={outputName} onChange={(event) => setOutputName(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" /></label><button type="button" onClick={addSignature} disabled={!pdfBytes || !signatureData || busy} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ArrowDownToLine className="h-4 w-4" />}{busy ? "Applying signature…" : "Apply & download PDF"}</button></StudioCard>
        <StudioCard className="flex items-start gap-2 p-4 text-xs leading-5 text-slate-500"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /><p>This creates a visible signature mark in the PDF. It is not a certificate-backed cryptographic signature or a verification of identity.</p></StudioCard>
      </div>
      <StudioCard className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 dark:border-slate-800 sm:p-5"><div><h2 className="font-bold text-slate-900 dark:text-white">Page preview & signature placement</h2><p className="mt-1 text-xs text-slate-500">Drag the signature on the page, or set the exact position in the controls.</p></div>{pdfDocument && <div className="inline-flex items-center gap-2"><button type="button" onClick={() => setPageNumber((page) => Math.max(1, page - 1))} disabled={pageNumber <= 1} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40 dark:border-slate-700" aria-label="Previous PDF page"><ArrowLeft className="h-4 w-4" /></button><span className="min-w-16 text-center text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">{pageNumber} / {pageCount}</span><button type="button" onClick={() => setPageNumber((page) => Math.min(pageCount, page + 1))} disabled={pageNumber >= pageCount} className="rounded-lg border border-slate-200 p-2 disabled:opacity-40 dark:border-slate-700" aria-label="Next PDF page"><ArrowRight className="h-4 w-4" /></button></div>}</div><div className="min-h-[420px] bg-slate-100 p-3 dark:bg-slate-950 sm:p-6">{pdfDocument ? <div ref={pdfStageRef} className="relative mx-auto w-fit max-w-full overflow-hidden rounded-lg bg-white shadow-lg"><canvas ref={pdfCanvasRef} className="block h-auto max-h-[76vh] max-w-full object-contain" />{signatureData && <Image src={signatureData} alt="Signature placement preview" width={1200} height={320} unoptimized draggable={false} onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); dragRef.current = { startX: event.clientX, startY: event.clientY, x: Number(positionX) || 0, y: Number(positionY) || 0 }; }} onPointerMove={updatePositionFromPointer} onPointerUp={() => { dragRef.current = null; }} onPointerCancel={() => { dragRef.current = null; }} style={signatureStyle} className="absolute z-10 cursor-move select-none object-contain" />}</div> : <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-5 text-center dark:border-slate-700 dark:bg-slate-900/60">{loading ? <LoaderCircle className="h-8 w-8 animate-spin text-purple-600" /> : <FileSignature className="h-9 w-9 text-purple-300" />}<p className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">{loading ? "Preparing your PDF preview" : "Your document will appear here"}</p><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">Select a PDF, then position the signature directly on the rendered page.</p></div>}{renderError && <p role="alert" className="mt-3 text-xs text-rose-700">{renderError}</p>}</div>{error && <p role="alert" className="border-t border-rose-100 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-200">{error}</p>}<div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 p-4 text-xs text-slate-500 dark:border-slate-800"><span>{signatureData ? "Signature ready · drag to fine-tune" : "Create or upload a signature to enable export"}</span><button type="button" onClick={() => { setPositionX("62"); setPositionY("76"); }} disabled={!signatureData} className="inline-flex items-center gap-1 font-bold text-purple-700 disabled:opacity-50 dark:text-purple-300"><RotateCcw className="h-3.5 w-3.5" />Reset placement</button></div></StudioCard>
    </div>
  </StudioPage>;
}
