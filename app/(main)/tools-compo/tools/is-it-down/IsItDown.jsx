"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  CircleX,
  Clock3,
  Copy,
  Globe,
  Info,
  LoaderCircle,
  RefreshCw,
  Server,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import { toast } from "sonner";
import StudioPage from "../StudioPage";
import { SelectField, STUDIO_FIELD, STUDIO_LABEL, StudioCard, StudioStat } from "../StudioUI";

const TOOL_HREF = "/tools/is-it-down";

function normalizeDisplayTarget(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z\d+.-]*:\/\//iu.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function StatusPill({ reachable, statusCode }) {
  if (statusCode >= 500) {
    return <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/50 dark:text-amber-200"><CircleAlert className="h-3.5 w-3.5" />Server error · reachable</span>;
  }
  if (reachable) {
    return <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"><CircleCheck className="h-3.5 w-3.5" />Online · responding</span>;
  }
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800 dark:bg-rose-950/50 dark:text-rose-200"><CircleX className="h-3.5 w-3.5" />No response from this probe</span>;
}

function ResponseChart({ values }) {
  const rows = values.slice(-8);
  const maximum = Math.max(1, ...rows.filter((item) => item.statusCode).map((item) => item.responseTimeMs || 0));
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-950/60">
      <div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="text-sm font-bold text-slate-900 dark:text-white">Response-time trace</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Latest checks from this session · milliseconds</p></div><Activity className="h-4 w-4 text-purple-500" /></div>
      {rows.length ? (
        <div className="flex h-28 items-end gap-2" role="img" aria-label="Bar chart of recent website response times">
          {rows.map((item, index) => {
            const height = item.statusCode ? Math.max(10, Math.round(((item.responseTimeMs || 0) / maximum) * 76)) : 8;
            return <div key={`${item.checkedAt}-${index}`} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"><span className="truncate text-[10px] font-bold tabular-nums text-slate-500 dark:text-slate-400">{item.statusCode ? `${item.responseTimeMs} ms` : "No reply"}</span><div className={`w-full max-w-12 rounded-t-lg ${item.statusCode >= 500 ? "bg-amber-500" : item.statusCode ? "bg-purple-500" : "bg-rose-400"}`} style={{ height }} /><span className="text-[10px] text-slate-400">#{index + 1}</span></div>;
          })}
        </div>
      ) : <div className="flex h-28 items-center justify-center text-xs text-slate-400">Run a check to start the trace.</div>}
    </div>
  );
}

async function copyText(value) {
  await navigator.clipboard.writeText(value);
}

export default function IsItDown() {
  const [domain, setDomain] = useState("");
  const [timeoutSeconds, setTimeoutSeconds] = useState("8");
  const [attemptCount, setAttemptCount] = useState("1");
  const [maxRedirects, setMaxRedirects] = useState("4");
  const [followRedirects, setFollowRedirects] = useState(true);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [serverChecks, setServerChecks] = useState([]);
  const [browserCheck, setBrowserCheck] = useState(null);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const targetUrl = useMemo(() => normalizeDisplayTarget(domain), [domain]);
  const latest = serverChecks.at(-1) || null;
  const latestServerResult = latest?.result || null;
  const connectedAttempts = serverChecks.filter((item) => item.result?.statusCode).length;
  const averageResponse = connectedAttempts
    ? Math.round(serverChecks.reduce((total, item) => total + (item.result?.responseTimeMs || 0), 0) / connectedAttempts)
    : null;

  const checkFromBrowser = async (url) => {
    const startedAt = performance.now();
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    try {
      await fetch(url, { mode: "no-cors", method: "GET", cache: "no-store", redirect: "manual", signal: controller.signal });
      return { reachable: true, responseTimeMs: Math.round(performance.now() - startedAt), checkedAt: new Date().toISOString() };
    } catch (probeError) {
      return {
        reachable: false,
        responseTimeMs: Math.round(performance.now() - startedAt),
        error: probeError.name === "AbortError" ? "No response within 7 seconds." : "The browser could not confirm a connection; network or browser policy may be blocking the check.",
        checkedAt: new Date().toISOString(),
      };
    } finally {
      window.clearTimeout(timer);
    }
  };

  const handleCheck = async (event) => {
    event.preventDefault();
    const cleanDomain = domain.trim();
    if (!cleanDomain) {
      setError("Enter a domain name to check.");
      return;
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(normalizeDisplayTarget(cleanDomain));
      if (!["http:", "https:"].includes(parsedUrl.protocol) || !parsedUrl.hostname) throw new Error("Invalid URL");
      const hostname = parsedUrl.hostname.replace(/^\[|\]$/gu, "");
      const isIpLiteral = /^\d{1,3}(?:\.\d{1,3}){3}$/u.test(hostname) || hostname.includes(":");
      const expectedPort = parsedUrl.protocol === "https:" ? "443" : "80";
      if (isIpLiteral || !hostname.includes(".") || /(?:^|\.)(?:localhost|local|internal|test|invalid|example|onion)$/iu.test(hostname) || parsedUrl.username || parsedUrl.password || (parsedUrl.port && parsedUrl.port !== expectedPort)) {
        throw new Error("Use a public domain name rather than an IP address, local host, or private address.");
      }
    } catch {
      setError("Enter a public domain on a standard HTTP or HTTPS port, such as example.com. Local hosts, IPs, custom ports and credentials are not accepted.");
      return;
    }

    const requestedAttempts = Math.max(1, Math.min(3, Number(attemptCount) || 1));
    const checkTarget = parsedUrl.href;
    setError("");
    setIsChecking(true);
    setServerChecks([]);
    setBrowserCheck(null);

    const browserPromise = checkFromBrowser(checkTarget);
    const collected = [];
    try {
      for (let index = 0; index < requestedAttempts; index += 1) {
        const response = await fetch("/api/site-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            domain: checkTarget,
            timeoutMs: Number(timeoutSeconds) * 1000,
            followRedirects,
            maxRedirects: Number(maxRedirects),
          }),
          signal: AbortSignal.timeout(18000),
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "The check could not be completed.");
        const entry = { ...payload, attempt: index + 1 };
        collected.push(entry);
        setServerChecks([...collected]);
      }
      const browserResult = await browserPromise;
      setBrowserCheck(browserResult);
      const lastServer = collected.at(-1);
      if (lastServer?.result?.statusCode) {
        setHistory((previous) => [{
          domain: parsedUrl.hostname,
          statusCode: lastServer.result.statusCode,
          responseTimeMs: lastServer.result.responseTimeMs,
          checkedAt: lastServer.checkedAt,
        }, ...previous].slice(0, 8));
      } else if (lastServer) {
        setHistory((previous) => [{ domain: parsedUrl.hostname, statusCode: null, responseTimeMs: null, checkedAt: lastServer.checkedAt }, ...previous].slice(0, 8));
      }
    } catch (checkError) {
      const browserResult = await browserPromise;
      setBrowserCheck(browserResult);
      setError(checkError.message || "The check failed. Please try again.");
    } finally {
      setIsChecking(false);
    }
  };

  const handleReset = () => {
    setDomain("");
    setServerChecks([]);
    setBrowserCheck(null);
    setError("");
  };

  const copyReport = async () => {
    const lines = [
      `Availability check: ${targetUrl}`,
      `Probe source: ${latest?.source || "ToolsTrek server region"}`,
      latestServerResult ? `HTTP: ${latestServerResult.statusCode} ${latestServerResult.statusText}` : `Server probe: ${latest?.error || "No result"}`,
      latestServerResult ? `Response: ${latestServerResult.responseTimeMs} ms` : "Response: unavailable",
      browserCheck ? `This device: ${browserCheck.reachable ? `reachable in ${browserCheck.responseTimeMs} ms (HTTP status hidden by browser security)` : browserCheck.error}` : "This device: no result",
      `Checked: ${latest?.checkedAt || new Date().toISOString()}`,
    ].join("\n");
    try {
      await copyText(lines);
      toast.success("Availability report copied.");
    } catch {
      toast.error("Clipboard access is unavailable in this browser.");
    }
  };

  return (
    <StudioPage
      title="Is It Down?"
      description="Compare a website response from your device with a server-side probe. Inspect HTTP status, response time, DNS address, redirects, TLS details, and recent checks in one clear report."
      category="Developer"
      href={TOOL_HREF}
      icon={Globe}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StudioStat label="Server probe" value={latestServerResult?.statusCode ? `${latestServerResult.statusCode}` : latest ? "No reply" : "Ready"} detail={latestServerResult?.statusText || "ToolsTrek server region"} icon={Server} />
        <StudioStat label="Response time" value={latestServerResult ? `${latestServerResult.responseTimeMs} ms` : "—"} detail={averageResponse !== null ? `${averageResponse} ms average in this run` : "HTTP response timing"} icon={Clock3} />
        <StudioStat label="This device" value={browserCheck ? (browserCheck.reachable ? "Reachable" : "No reply") : "Not checked"} detail={browserCheck ? `${browserCheck.responseTimeMs} ms · status hidden by browser` : "Independent browser-side probe"} icon={Wifi} />
        <StudioStat label="Probe attempts" value={serverChecks.length ? `${connectedAttempts}/${serverChecks.length} replied` : "—"} detail="Repeated checks on request" icon={Activity} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <StudioCard className="p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3"><div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Globe className="h-5 w-5" /></div><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Check a website</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">We compare a lightweight browser connection with a server-region HTTP probe.</p></div></div>
          <form onSubmit={handleCheck} className="space-y-4">
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><label htmlFor="is-it-down-domain" className={`${STUDIO_LABEL} mb-0`}>Website URL to check</label><span className="rounded-full bg-purple-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-purple-700 dark:bg-purple-950/40 dark:text-purple-200">Required</span></div>
              <div className="relative">
                <Globe aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-500" />
                <input id="is-it-down-domain" name="websiteUrl" type="text" inputMode="url" autoComplete="url" aria-required="true" aria-invalid={Boolean(error)} maxLength="1800" value={domain} onChange={(event) => { setDomain(event.target.value); setError(""); }} placeholder="https://yourwebsite.com" aria-describedby="is-it-down-url-help" autoCapitalize="none" autoCorrect="off" spellCheck="false" className={`${STUDIO_FIELD} min-w-0 py-3 pl-11 text-base ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100 dark:focus:ring-rose-950" : ""}`} />
              </div>
              <p id="is-it-down-url-help" className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">Paste your website address here, for example <span className="font-semibold text-slate-700 dark:text-slate-300">https://example.com</span>. You can also enter just <span className="font-semibold text-slate-700 dark:text-slate-300">example.com</span>; HTTPS is assumed. Public websites only.</p>
            </div>

            <div className="rounded-2xl border border-purple-200 bg-purple-50/80 p-4 dark:border-purple-900/50 dark:bg-purple-950/20">
              <div className="flex items-start gap-3"><Info className="mt-0.5 h-4 w-4 shrink-0 text-purple-600 dark:text-purple-300" /><p className="text-xs leading-5 text-purple-900 dark:text-purple-100">A server-region response proves that endpoint answered there. It cannot prove global availability; the device-side check adds a second perspective, while its HTTP code is hidden by browser security.</p></div>
            </div>

            {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{error}</div>}

            <div className="rounded-2xl border border-slate-200 dark:border-slate-700">
              <button type="button" onClick={() => setIsAdvancedOpen((open) => !open)} aria-expanded={isAdvancedOpen} aria-controls="site-status-advanced" className="flex w-full items-center justify-between gap-3 p-4 text-left">
                <span className="flex items-center gap-3"><span className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Activity className="h-4 w-4" /></span><span><span className="block text-sm font-bold text-slate-900 dark:text-white">Probe settings</span><span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">Timeout, redirect policy, and repeat count</span></span></span>
                <ChevronDown className={`h-4 w-4 text-slate-500 transition-transform ${isAdvancedOpen ? "rotate-180" : ""}`} />
              </button>
              {isAdvancedOpen && <div id="site-status-advanced" className="grid gap-4 border-t border-slate-200 p-4 dark:border-slate-700 sm:grid-cols-2">
                <SelectField id="site-timeout" label="Response timeout" value={timeoutSeconds} onChange={setTimeoutSeconds} options={[{ value: "3", label: "3 seconds" }, { value: "5", label: "5 seconds" }, { value: "8", label: "8 seconds" }, { value: "12", label: "12 seconds" }]} />
                <SelectField id="site-attempts" label="Repeat checks" value={attemptCount} onChange={setAttemptCount} options={[{ value: "1", label: "Once" }, { value: "2", label: "2 attempts" }, { value: "3", label: "3 attempts" }]} />
                <SelectField id="site-redirect-count" label="Maximum redirects" value={maxRedirects} onChange={setMaxRedirects} options={[{ value: "0", label: "Do not follow" }, { value: "2", label: "Up to 2" }, { value: "4", label: "Up to 4" }, { value: "5", label: "Up to 5" }]} />
                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">Follow redirects</span><span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">Inspect the final destination</span></span><input type="checkbox" checked={followRedirects} onChange={(event) => setFollowRedirects(event.target.checked)} className="h-4 w-4 accent-purple-600" /></label>
              </div>}
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row">
              <button type="button" onClick={handleReset} disabled={isChecking} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"><RefreshCw className="h-4 w-4" />Reset</button>
              <button type="submit" disabled={isChecking} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-purple-800 disabled:cursor-wait disabled:opacity-70 dark:bg-purple-600 dark:hover:bg-purple-500">{isChecking ? <><LoaderCircle className="h-4 w-4 animate-spin" />Checking…</> : <><Activity className="h-4 w-4" />Check availability</>}</button>
            </div>
          </form>
        </StudioCard>

        <section className="min-w-0 space-y-5">
          <StudioCard className="min-w-0 p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-bold text-slate-900 dark:text-white">Availability report</h2>{latestServerResult && <StatusPill reachable={latestServerResult.statusCode < 500} statusCode={latestServerResult.statusCode} />}</div><p className="mt-1 break-all text-sm text-slate-500 dark:text-slate-400">{latestServerResult?.finalUrl || (latest ? latest.requestedUrl : "Your results will appear here")}</p></div>
              {(latest || browserCheck) && <button type="button" onClick={copyReport} className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200"><Copy className="h-3.5 w-3.5" />Copy report</button>}
            </div>

            {isChecking && !serverChecks.length && <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-purple-200 text-center dark:border-purple-900/60"><LoaderCircle className="h-7 w-7 animate-spin text-purple-600" /><p className="mt-3 text-sm font-bold text-slate-800 dark:text-white">Probing {targetUrl}</p><p className="mt-1 text-xs text-slate-500">Checking the device and server perspectives.</p></div>}

            {!isChecking && !serverChecks.length && !error && <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 px-4 text-center dark:border-slate-700"><span className="rounded-2xl bg-purple-100 p-3 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300"><Globe className="h-6 w-6" /></span><h3 className="mt-4 text-sm font-bold text-slate-800 dark:text-white">Ready when you are</h3><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">Run a check to compare device reachability, HTTP response, network timing, DNS resolution and TLS details.</p></div>}

            {latest && <div className="space-y-4">
              {!latest.result ? <div role="status" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-900/50 dark:bg-rose-950/20"><div className="flex items-center gap-2 text-sm font-bold text-rose-800 dark:text-rose-200"><CircleX className="h-4 w-4" />No server response</div><p className="mt-2 text-sm leading-6 text-rose-800 dark:text-rose-200">{latest.error}</p><p className="mt-2 text-xs text-rose-700/80 dark:text-rose-300/80">This is a failed probe from the ToolsTrek server region. The website may still be reachable from another location.</p></div> : <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400"><Activity className="h-4 w-4" />HTTP response</div><div className="mt-2 flex items-baseline gap-2"><span className="text-3xl font-black tabular-nums text-slate-900 dark:text-white">{latest.result.statusCode}</span><span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{latest.result.statusText}</span></div><p className="mt-1 text-xs text-slate-500">A 4xx/5xx response means the server answered, though the requested page may have an error.</p></div>
                  <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400"><Clock3 className="h-4 w-4" />Response time</div><div className="mt-2 flex items-baseline gap-1"><span className="text-3xl font-black tabular-nums text-slate-900 dark:text-white">{latest.result.responseTimeMs}</span><span className="text-sm font-semibold text-slate-500">ms</span></div><p className="mt-1 text-xs text-slate-500">DNS {latest.result.dnsTimeMs} ms · total {latest.result.totalTimeMs} ms</p></div>
                  <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400"><Server className="h-4 w-4" />Resolved server</div><p className="mt-2 break-all font-mono text-sm font-bold text-slate-900 dark:text-white">{latest.result.resolvedAddress}</p><p className="mt-1 text-xs text-slate-500">IP address selected for this server-region probe.</p></div>
                  <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400"><ShieldCheck className="h-4 w-4" />Transport security</div>{latest.result.tls ? <><p className={`mt-2 text-sm font-bold ${latest.result.tls.certificateValid ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}`}>{latest.result.tls.certificateValid ? "TLS certificate valid" : "TLS certificate issue"}</p><p className="mt-1 text-xs text-slate-500">{latest.result.tls.protocol || "TLS"} · {latest.result.tls.cipher || "Cipher not reported"}{latest.result.tls.certificateIssue ? ` · ${latest.result.tls.certificateIssue}` : ""}</p>{latest.result.tls.expiresAt && <p className="mt-1 text-xs text-slate-500">Certificate expires {new Date(latest.result.tls.expiresAt).toLocaleDateString()}</p>}</> : <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Plain HTTP · no TLS</p>}</div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Server header</p><p className="mt-1 break-words text-xs font-semibold text-slate-700 dark:text-slate-200">{latest.result.server || "Not provided"}</p></div>
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Content type</p><p className="mt-1 break-words text-xs font-semibold text-slate-700 dark:text-slate-200">{latest.result.contentType || "Not provided"}</p></div>
                </div>
                {latest.result.redirects?.length > 0 && <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><p className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-200">Redirect chain · {latest.result.redirects.length} hop(s)</p><ol className="space-y-2">{latest.result.redirects.map((redirect, index) => <li key={`${redirect.from}-${index}`} className="flex min-w-0 items-start gap-2 text-xs"><span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-slate-500 dark:bg-slate-800">{redirect.statusCode}</span><span className="min-w-0 break-all text-slate-600 dark:text-slate-300">{redirect.from}<ArrowUpRight className="mx-1 inline h-3 w-3" />{redirect.to}</span></li>)}</ol></div>}
                {latest.result.redirectLimitReached && <p className="text-xs text-amber-700 dark:text-amber-300">Redirect limit reached. The final response shown may itself be another redirect.</p>}
              </>}

              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <div className="mb-3 flex items-center gap-2"><Wifi className="h-4 w-4 text-purple-600 dark:text-purple-300" /><h3 className="text-sm font-bold text-slate-900 dark:text-white">From this device</h3></div>
                {!browserCheck ? <p className="text-xs text-slate-500">Browser connection check is running…</p> : <div className="flex flex-wrap items-start justify-between gap-2"><div><p className={`text-sm font-bold ${browserCheck.reachable ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}`}>{browserCheck.reachable ? "A response reached your browser" : "Could not confirm a browser response"}</p><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{browserCheck.reachable ? `Connected in ${browserCheck.responseTimeMs} ms. Browser security hides the HTTP status from this page.` : browserCheck.error}</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-300">Device vantage</span></div>}
              </div>

              <p className="text-[11px] leading-5 text-slate-400">Checked {new Date(latest.checkedAt).toLocaleString()} · This tool submits the entered address to the ToolsTrek server for the remote probe.</p>
            </div>}
          </StudioCard>

          <ResponseChart values={history} />
          {history.length > 0 && <StudioCard className="p-5"><div className="mb-3 flex items-center gap-2"><Clock3 className="h-4 w-4 text-purple-500" /><h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent checks in this session</h3></div><div className="space-y-2">{history.slice(0, 5).map((item, index) => <div key={`${item.checkedAt}-${index}`} className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5 text-xs dark:bg-slate-950"><span className="min-w-0 truncate font-semibold text-slate-700 dark:text-slate-200">{item.domain}</span><span className="shrink-0 font-mono text-slate-500">{item.statusCode ?? "No reply"} · {item.responseTimeMs ? `${item.responseTimeMs} ms` : "—"}</span></div>)}</div></StudioCard>}
        </section>
      </div>

      <StudioCard className="p-5 sm:p-6">
        <div className="flex items-start gap-3"><div className="rounded-xl bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Info className="h-5 w-5" /></div><div><h2 className="font-bold text-slate-900 dark:text-white">Read the result in context</h2><div className="mt-2 grid gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300 sm:grid-cols-3"><p><strong>HTTP response received:</strong> the host is reachable from the probe region. A 4xx or 5xx code indicates an application or server error, not a network outage.</p><p><strong>Server check fails, device check replies:</strong> the site may restrict the probe region or have a regional route issue.</p><p><strong>Both checks fail:</strong> the site may be down, though DNS, firewall, TLS, or temporary routing problems can produce the same result.</p></div></div></div>
      </StudioCard>
    </StudioPage>
  );
}
