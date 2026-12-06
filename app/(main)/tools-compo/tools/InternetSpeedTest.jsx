"use client";

import React, { useEffect, useRef, useState } from "react";
import { Activity, Gauge, Play, RotateCcw, Square } from "lucide-react";
import ToolPageShell from "../ToolPageShell";

function ToolHeader({ icon: Icon, eyebrow, title, description }) {
  return (
    <header className="tt-studio-hero">
      <div className="tt-studio-mark" aria-hidden="true"><Icon size={24} strokeWidth={1.8} /></div>
      <div className="tt-studio-copy"><p className="tt-eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>
    </header>
  );
}

function ToolCard({ children, className = "", ...props }) {
  return <section className={`tt-card ${className}`} {...props}>{children}</section>;
}

function ToolHeading({ title, description, action }) {
  return <div className="tt-card-heading"><div><h2>{title}</h2>{description ? <p>{description}</p> : null}</div>{action}</div>;
}

function ToolLabel({ children, htmlFor, hint }) {
  return <label className="tt-label" htmlFor={htmlFor}><span>{children}</span>{hint ? <small>{hint}</small> : null}</label>;
}

function ToolButton({ children, variant = "primary", className = "", ...props }) {
  return <button className={`tt-button tt-button-${variant} ${className}`} {...props}>{children}</button>;
}

function ToolStat({ label, value, detail }) {
  return <div className="tt-stat"><span>{label}</span><strong>{value}</strong>{detail ? <small>{detail}</small> : null}</div>;
}

function ToolCallout({ tone = "info", children }) {
  return <div className={`tt-callout tt-callout-${tone}`}>{children}</div>;
}

const ENDPOINT = "https://speed.cloudflare.com";
const MB = 1024 * 1024;

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

function formatSpeed(value) {
  if (!Number.isFinite(value)) return "—";
  return value >= 100 ? value.toFixed(0) : value.toFixed(1);
}

async function measureDownload(bytes, signal, onProgress, onTraffic) {
  const started = performance.now();
  const response = await fetch(`${ENDPOINT}/__down?bytes=${bytes}&_=${Date.now()}`, { cache: "no-store", signal });
  if (!response.ok) throw new Error(`Download probe returned HTTP ${response.status}.`);
  let transferred = 0;
  if (response.body?.getReader) {
    const reader = response.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      transferred += value.byteLength;
      onTraffic(transferred);
      const elapsed = Math.max(1, performance.now() - started);
      onProgress(Math.min(99, transferred / bytes * 100), transferred * 8 / elapsed / 1000);
    }
  } else {
    const body = await response.arrayBuffer();
    transferred = body.byteLength;
    onTraffic(transferred);
  }
  const elapsed = Math.max(1, performance.now() - started);
  onProgress(100, transferred * 8 / elapsed / 1000);
  return { mbps: transferred * 8 / elapsed / 1000, bytes: transferred };
}

async function measureUpload(bytes, signal, onProgress, onTraffic) {
  const body = new Uint8Array(bytes);
  const started = performance.now();
  let transferred = 0;
  const progressTimer = window.setInterval(() => {
    const elapsed = Math.max(1, performance.now() - started);
    onProgress(35 + Math.min(60, elapsed / 35), 0);
  }, 180);
  try {
    const response = await fetch(`${ENDPOINT}/__up?bytes=${bytes}`, { method: "POST", body, cache: "no-store", signal, headers: { "Content-Type": "application/octet-stream" } });
    if (!response.ok) throw new Error(`Upload probe returned HTTP ${response.status}.`);
    await response.arrayBuffer();
    transferred = bytes;
    onTraffic(transferred);
  } finally {
    window.clearInterval(progressTimer);
  }
  const elapsed = Math.max(1, performance.now() - started);
  onProgress(100, transferred * 8 / elapsed / 1000);
  return { mbps: transferred * 8 / elapsed / 1000, bytes: transferred };
}

async function measureLatency(signal, onProgress) {
  const values = [];
  for (let index = 0; index < 7; index += 1) {
    if (signal.aborted) throw new DOMException("Test stopped", "AbortError");
    const started = performance.now();
    const response = await fetch(`${ENDPOINT}/__down?bytes=0&_=${Date.now()}-${index}`, { cache: "no-store", signal });
    if (!response.ok) throw new Error(`Latency probe returned HTTP ${response.status}.`);
    await response.arrayBuffer();
    const elapsed = performance.now() - started;
    if (index > 0) values.push(elapsed);
    onProgress((index + 1) / 7 * 100);
  }
  const jitter = values.length > 1 ? values.slice(1).reduce((sum, value, index) => sum + Math.abs(value - values[index]), 0) / (values.length - 1) : 0;
  return { ping: median(values), jitter };
}

function qualityLabel(eligible, pending, positive, negative) {
  return pending ? "Waiting for test" : positive ? "Comfortable" : negative ? "Needs more speed" : eligible ? "Meets baseline" : "Not enough data";
}

export default function InternetSpeedTest() {
  const [downloadSize, setDownloadSize] = useState(10);
  const [uploadSize, setUploadSize] = useState(3);
  const [stage, setStage] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [liveRate, setLiveRate] = useState(0);
  const [download, setDownload] = useState(null);
  const [upload, setUpload] = useState(null);
  const [latency, setLatency] = useState(null);
  const [trafficBytes, setTrafficBytes] = useState(0);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const controllerRef = useRef(null);
  const running = stage === "latency" || stage === "download" || stage === "upload";
  const dataUsed = (trafficBytes / MB).toFixed(2);

  const stop = () => controllerRef.current?.abort();
  const reset = () => {
    stop();
    setStage("idle"); setProgress(0); setLiveRate(0); setDownload(null); setUpload(null); setLatency(null); setTrafficBytes(0); setError("");
  };

  const start = async () => {
    if (running) return;
    const controller = new AbortController();
    controllerRef.current = controller;
    setStage("latency"); setProgress(0); setLiveRate(0); setDownload(null); setUpload(null); setLatency(null); setTrafficBytes(0); setError("");
    const addTraffic = (bytes) => setTrafficBytes((current) => current + bytes);
    try {
      const ping = await measureLatency(controller.signal, setProgress);
      setLatency(ping);
      setStage("download"); setProgress(0);
      const down = await measureDownload(Number(downloadSize) * MB, controller.signal, (nextProgress, rate) => { setProgress(nextProgress); setLiveRate(rate); }, (bytes) => setTrafficBytes(bytes));
      setDownload(down);
      setStage("upload"); setProgress(0); setLiveRate(0);
      const up = await measureUpload(Number(uploadSize) * MB, controller.signal, (nextProgress, rate) => { setProgress(nextProgress); setLiveRate(rate); }, addTraffic);
      setUpload(up);
      setStage("complete"); setProgress(100); setLiveRate(0);
      setHistory((items) => [{ time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), down: down.mbps, up: up.mbps, ping: ping.ping }, ...items].slice(0, 5));
    } catch (reason) {
      if (reason?.name === "AbortError") setStage("stopped");
      else { setStage("error"); setError(reason?.message || "The speed test could not connect. Check your connection and try again."); }
    } finally {
      controllerRef.current = null;
    }
  };

  useEffect(() => () => controllerRef.current?.abort(), []);

  const hasResults = download && upload && latency;
  const can4k = hasResults && download.mbps >= 25;
  const canCall = hasResults && download.mbps >= 5 && upload.mbps >= 3 && latency.ping < 150 && latency.jitter < 30;
  const streamCount = hasResults ? Math.floor(download.mbps / 25) : 0;
  const angle = hasResults ? Math.min(1, download.mbps / 250) : stage === "download" ? Math.min(1, liveRate / 250) : 0;

  return (
    <ToolPageShell widthClassName="max-w-7xl">
      <div className="tt-studio">
      <div className="tt-layout tt-layout-speed">
        <ToolCard className="tt-speed-gauge-card">
          <div className="tt-speed-topline"><span className="tt-live-dot" />{running ? `Testing ${stage}…` : stage === "complete" ? "Test complete" : "Ready when you are"}<span className="tt-speed-data">{dataUsed} MB used</span></div>
          <div className="tt-speed-meter"><svg viewBox="0 0 220 220" role="img" aria-label={`Download speed ${formatSpeed(download?.mbps ?? liveRate)} megabits per second`}><circle cx="110" cy="110" r="88" className="tt-meter-track" /><circle cx="110" cy="110" r="88" className="tt-meter-progress" style={{ strokeDashoffset: `${553 - 553 * angle}` }} /></svg><div className="tt-meter-reading"><strong>{stage === "download" && !download ? formatSpeed(liveRate) : formatSpeed(download?.mbps)}</strong><span>Mbps download</span></div></div>
          <div className="tt-stage-caption">{stage === "idle" || stage === "stopped" ? "Your speed results are measured live." : stage === "complete" ? "Measurements saved in this page for comparison." : `${stage === "latency" ? "Checking response time" : stage === "download" ? "Measuring downstream" : "Measuring upstream"} · ${Math.round(progress)}%`}</div>
          {running && <div className="tt-progress-track"><span style={{ width: `${progress}%` }} /></div>}
          <div className="tt-button-row tt-speed-actions">{running ? <ToolButton variant="secondary" onClick={stop}><Square size={15} /> Stop test</ToolButton> : <ToolButton onClick={start}><Play size={16} fill="currentColor" /> {hasResults ? "Run again" : "Start speed test"}</ToolButton>}{hasResults && !running && <ToolButton variant="secondary" onClick={reset}><RotateCcw size={15} /> Clear results</ToolButton>}</div>
          {error && <ToolCallout tone="error">{error} The measurement service may be unavailable or blocked by a network policy.</ToolCallout>}
          {stage === "error" && <ToolButton variant="secondary" onClick={start}>Try again</ToolButton>}
          {stage === "stopped" && <ToolCallout>The test was stopped. Start again any time; the partial transfer is included in the data used.</ToolCallout>}
        </ToolCard>

        <div className="tt-stack">
          <ToolCard>
            <ToolHeading title="Your connection" description="Each reading measures this device's route to a nearby Cloudflare test endpoint." />
            <div className="tt-stat-grid tt-stat-grid-two"><ToolStat label="Download" value={download ? `${formatSpeed(download.mbps)} Mbps` : "—"} detail="Streaming and file retrieval" /><ToolStat label="Upload" value={upload ? `${formatSpeed(upload.mbps)} Mbps` : "—"} detail="Calls, sharing and sending" /><ToolStat label="Ping" value={latency ? `${latency.ping.toFixed(0)} ms` : "—"} detail="Median of six response samples" /><ToolStat label="Jitter" value={latency ? `${latency.jitter.toFixed(1)} ms` : "—"} detail="Average change between samples" /></div>
          </ToolCard>
          <ToolCard>
            <ToolHeading title="Choose your test profile" description="Control the amount of test data. Larger samples can steady results on faster lines." />
            <div className="tt-settings-grid"><div className="tt-field"><ToolLabel htmlFor="speed-download-size">Download sample <span className="tt-hint">MB</span></ToolLabel><input id="speed-download-size" className="tt-input" type="number" min="1" max="50" value={downloadSize} disabled={running} onChange={(event) => setDownloadSize(Math.max(1, Math.min(50, Number(event.target.value) || 1)))} /></div><div className="tt-field"><ToolLabel htmlFor="speed-upload-size">Upload sample <span className="tt-hint">MB</span></ToolLabel><input id="speed-upload-size" className="tt-input" type="number" min="1" max="25" value={uploadSize} disabled={running} onChange={(event) => setUploadSize(Math.max(1, Math.min(25, Number(event.target.value) || 1)))} /></div></div>
            <div className="tt-preset-row"><span>Presets</span>{[["Quick", 3, 1], ["Balanced", 10, 3], ["High speed", 25, 8]].map(([label, d, u]) => <button key={label} disabled={running} onClick={() => { setDownloadSize(d); setUploadSize(u); }}>{label} · {d}/{u} MB</button>)}</div>
          </ToolCard>
        </div>
      </div>
      <div className="tt-layout tt-layout-two">
        <ToolCard>
          <ToolHeading title="What can your line handle?" description="These are practical baselines; real apps also depend on Wi-Fi, congestion, device load and server location." />
          <div className="tt-readiness-list"><div className={can4k ? "is-ready" : hasResults ? "is-low" : ""}><span className="tt-readiness-icon">4K</span><div><strong>4K video streaming</strong><small>Recommended baseline: 25 Mbps download per stream</small></div><b>{qualityLabel(hasResults, !hasResults, download?.mbps >= 50, hasResults && !can4k)}</b></div><div className={canCall ? "is-ready" : hasResults ? "is-low" : ""}><span className="tt-readiness-icon"><Activity size={17} /></span><div><strong>HD video call</strong><small>Needs around 5 Mbps down, 3 Mbps up and steady latency</small></div><b>{qualityLabel(hasResults, !hasResults, canCall && (download?.mbps >= 15 || upload?.mbps >= 8), hasResults && !canCall)}</b></div></div>
          {hasResults && <ToolCallout tone={can4k && canCall ? "success" : "info"}>{can4k ? `At the measured download rate, the line meets the 25 Mbps baseline for about ${Math.max(1, streamCount)} 4K stream${streamCount === 1 ? "" : "s"}.` : "The download result is below the 25 Mbps guideline for one 4K stream."} {canCall ? "The measured upload and latency also meet the HD call guideline." : "The measured results do not meet every HD call guideline."}</ToolCallout>}
        </ToolCard>
        <ToolCard>
          <ToolHeading title="Recent measurements" description="A short session history helps you compare another room, device or Wi-Fi band." action={history.length > 0 ? <button className="tt-text-button" onClick={() => setHistory([])}>Clear</button> : null} />
          {history.length ? <div className="tt-table-wrap"><table className="tt-table"><thead><tr><th>Time</th><th>Down</th><th>Up</th><th>Ping</th></tr></thead><tbody>{history.map((item, index) => <tr key={`${item.time}-${index}`}><th>{item.time}</th><td>{formatSpeed(item.down)} Mbps</td><td>{formatSpeed(item.up)} Mbps</td><td>{item.ping.toFixed(0)} ms</td></tr>)}</tbody></table></div> : <div className="tt-empty-state"><Activity size={22} /><span>Your completed tests will appear here.</span></div>}
          <ToolCallout>Data used counts download and upload payload bytes. The reading excludes small request headers and may differ from the amount recorded by your ISP.</ToolCallout>
        </ToolCard>
      </div>
      <ToolCard className="tt-info-card"><ToolHeading title="How to get a representative reading" description="A speed test reflects one device and one route at one moment. A few small setup choices can make the result more useful." /><div className="tt-tips-grid"><p><strong>Use a steady connection</strong><span>For the cleanest baseline, connect over Ethernet or stand near your Wi-Fi access point.</span></p><p><strong>Pause heavy transfers</strong><span>Cloud backups and other streaming devices share the same connection capacity.</span></p><p><strong>Compare repeat runs</strong><span>Run a second test at a different time before deciding the line is consistently slow.</span></p></div><ToolCallout>Pressing Start sends test requests directly from your browser to speed.cloudflare.com. Cloudflare can see your public IP address. Results stay in this page and are not uploaded to ToolsTrek.</ToolCallout></ToolCard>
        <p className="tt-privacy-note"><span aria-hidden="true">◆</span> Your settings stay on this device. No account or subscription required.</p>
      </div>
    </ToolPageShell>
  );
}
