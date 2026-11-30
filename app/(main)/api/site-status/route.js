import dns from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import tls from "node:tls";
import { domainToASCII } from "node:url";

export const runtime = "nodejs";
export const maxDuration = 20;

const MAX_BODY_BYTES = 2048;
const DEFAULT_TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 5;

function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function ipv4IsPublic(address) {
  const parts = address.split(".").map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [a, b, c] = parts;
  if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && (b === 168 || (b === 0 && c <= 2) || (b === 88 && c === 99))) return false;
  if (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) return false;
  if (a === 203 && b === 0 && c === 113) return false;
  if (a === 255 && b === 255 && c === 255) return false;
  return true;
}

function ipv6IsPublic(address) {
  const normalized = address.toLowerCase().split("%", 1)[0];
  const mapped = normalized.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/u);
  if (mapped) return ipv4IsPublic(mapped[1]);
  if (normalized === "::" || normalized === "::1") return false;
  const firstHextet = Number.parseInt(normalized.split(":")[0] || "0", 16);
  if (!Number.isFinite(firstHextet) || firstHextet < 0x2000 || firstHextet > 0x3fff) return false;
  if (/^2001:(?:0|10|20|db8)(?::|$)/u.test(normalized)) return false;
  if (/^2002:/u.test(normalized) || /^3fff:/u.test(normalized)) return false;
  return true;
}

function isPublicAddress(address) {
  const family = net.isIP(address);
  if (family === 4) return ipv4IsPublic(address);
  if (family === 6) return ipv6IsPublic(address);
  return false;
}

function normalizeTarget(value) {
  if (typeof value !== "string" || !value.trim() || value.length > 1800) return null;
  let url;
  try {
    const input = value.trim();
    url = new URL(/^[a-z][a-z\d+.-]*:\/\//iu.test(input) ? input : `https://${input}`);
  } catch {
    return null;
  }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;

  const rawHostname = url.hostname.replace(/^\[|\]$/gu, "").replace(/\.$/u, "");
  const hostname = net.isIP(rawHostname) ? rawHostname : domainToASCII(rawHostname).toLowerCase();
  if (!hostname || hostname.length > 253) return null;
  if (!net.isIP(hostname)) {
    if (!hostname.includes(".")) return null;
    if (/(?:^|\.)(?:localhost|local|internal|test|invalid|example|onion)$/iu.test(hostname)) return null;
    const labels = hostname.split(".");
    if (labels.some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/iu.test(label))) return null;
  }

  const port = Number(url.port || (url.protocol === "https:" ? 443 : 80));
  if ((url.protocol === "https:" && port !== 443) || (url.protocol === "http:" && port !== 80)) return null;
  if (url.pathname.length + url.search.length > 1500) return null;
  return { url, hostname, port, protocol: url.protocol };
}

async function resolvePublicAddress(hostname, remainingMs) {
  const family = net.isIP(hostname);
  const lookup = family
    ? Promise.resolve([{ address: hostname, family }])
    : dns.lookup(hostname, { all: true, verbatim: true });
  let timeoutId;
  try {
    const addresses = await Promise.race([
      lookup,
      new Promise((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error("DNS_TIMEOUT")), Math.max(1, Math.min(4500, remainingMs)));
      }),
    ]);
    if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address))) {
      throw new Error("PRIVATE_OR_RESERVED_ADDRESS");
    }
    return addresses[0];
  } finally {
    clearTimeout(timeoutId);
  }
}

function requestTargetMethod(target, address, timeoutMs, method) {
  return new Promise((resolve, reject) => {
    const client = target.protocol === "https:" ? https : http;
    const startedAt = Date.now();
    const options = {
      hostname: address.address,
      family: address.family,
      port: target.port,
      path: `${target.url.pathname}${target.url.search}`,
      method,
      headers: {
        Host: target.url.host,
        "User-Agent": "ToolsTrek-Availability-Check/1.0",
        Accept: "*/*",
        Connection: "close",
      },
      timeout: timeoutMs,
    };
    if (method === "GET") options.headers.Range = "bytes=0-0";
    if (target.protocol === "https:") {
      options.servername = net.isIP(target.hostname) ? undefined : target.hostname;
      options.rejectUnauthorized = false;
    }

    const request = client.request(options, (response) => {
      const socket = request.socket;
      const certificate = target.protocol === "https:" && socket?.getPeerCertificate?.() ? socket.getPeerCertificate() : null;
      const identityError = certificate ? tls.checkServerIdentity(target.hostname, certificate) : null;
      const serverHeader = response.headers.server;
      const contentType = response.headers["content-type"];
      const location = response.headers.location || null;
      const payload = {
        statusCode: response.statusCode || 0,
        statusText: response.statusMessage || "",
        method,
        responseTimeMs: Date.now() - startedAt,
        resolvedAddress: address.address,
        server: typeof serverHeader === "string" ? serverHeader.slice(0, 120) : null,
        contentType: typeof contentType === "string" ? contentType.split(";")[0].slice(0, 100) : null,
        location: typeof location === "string" ? location.slice(0, 1800) : null,
        tls: target.protocol === "https:" ? {
          protocol: socket?.getProtocol?.() || null,
          cipher: socket?.getCipher?.()?.standardName || socket?.getCipher?.()?.name || null,
          certificateValid: Boolean(socket?.authorized) && !identityError,
          certificateIssue: socket?.authorizationError || identityError?.code || null,
          expiresAt: certificate?.valid_to || null,
        } : null,
      };
      response.on("error", () => {});
      response.destroy();
      resolve(payload);
    });

    request.setTimeout(timeoutMs, () => request.destroy(new Error("PROBE_TIMEOUT")));
    request.once("error", reject);
    request.end();
  });
}

async function requestTarget(target, address, timeoutMs) {
  const head = await requestTargetMethod(target, address, timeoutMs, "HEAD");
  if (head.statusCode !== 405 && head.statusCode !== 501) return head;
  const get = await requestTargetMethod(target, address, Math.max(1, timeoutMs - head.responseTimeMs), "GET");
  return { ...get, responseTimeMs: head.responseTimeMs + get.responseTimeMs, method: "GET · HEAD unsupported" };
}

async function runProbe(target, { timeoutMs, followRedirects, maxRedirects }) {
  const startedAt = Date.now();
  const redirects = [];
  let current = target;
  let dnsTimeMs = 0;
  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const remaining = timeoutMs - (Date.now() - startedAt);
    if (remaining <= 0) throw new Error("PROBE_TIMEOUT");
    const dnsStarted = Date.now();
    const address = await resolvePublicAddress(current.hostname, remaining);
    dnsTimeMs += Date.now() - dnsStarted;
    const response = await requestTarget(current, address, Math.max(1, timeoutMs - (Date.now() - startedAt)));
    const isRedirect = response.statusCode >= 300 && response.statusCode < 400 && response.location;
    if (!isRedirect || !followRedirects || hop === maxRedirects) {
      return {
        ...response,
        requestedUrl: target.url.href,
        finalUrl: current.url.href,
        dnsTimeMs,
        totalTimeMs: Date.now() - startedAt,
        redirects,
        redirectLimitReached: Boolean(isRedirect && followRedirects && hop === maxRedirects),
      };
    }

    let next;
    try {
      next = normalizeTarget(new URL(response.location, current.url).href);
    } catch {
      next = null;
    }
    if (!next) throw new Error("REDIRECT_BLOCKED");
    redirects.push({ statusCode: response.statusCode, from: current.url.href, to: next.url.href });
    current = next;
  }
  throw new Error("REDIRECT_LIMIT");
}

function errorMessage(error) {
  if (error.message === "DNS_TIMEOUT") return "The domain lookup timed out.";
  if (error.message === "PROBE_TIMEOUT") return "The website did not respond before the selected timeout.";
  if (error.message === "PRIVATE_OR_RESERVED_ADDRESS") return "This domain resolves to a private or reserved network address, which this checker will not probe.";
  if (error.message === "REDIRECT_BLOCKED") return "A redirect pointed to a private, reserved, or unsupported destination and was blocked.";
  if (error.code === "ENOTFOUND" || error.code === "EAI_AGAIN") return "The domain could not be resolved from the probe server.";
  if (error.code === "ECONNREFUSED") return "The host resolved, but the web server refused the connection.";
  if (error.code === "ECONNRESET") return "The host closed the connection before returning a response.";
  if (error.code === "CERT_HAS_EXPIRED" || error.code === "ERR_TLS_CERT_ALTNAME_INVALID") return "The TLS connection failed certificate validation before a web response was returned.";
  return "The website could not be reached from the probe server.";
}

export async function POST(request) {
  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    return json({ error: "Could not read the request body." }, 400);
  }
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) return json({ error: "Request body is too large." }, 413);

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return json({ error: "Send a valid JSON request." }, 400);
  }

  const target = normalizeTarget(body?.domain);
  if (!target) return json({ error: "Enter a valid public website using HTTP or HTTPS on its standard web port." }, 400);

  const timeoutMs = Math.max(2500, Math.min(12000, Number(body.timeoutMs) || DEFAULT_TIMEOUT_MS));
  const maxRedirects = Math.max(0, Math.min(MAX_REDIRECTS, Number(body.maxRedirects) || 0));
  const followRedirects = body.followRedirects !== false;

  try {
    const result = await runProbe(target, { timeoutMs, followRedirects, maxRedirects });
    return json({ ok: true, source: "ToolsTrek server region", checkedAt: new Date().toISOString(), result });
  } catch (error) {
    return json({
      ok: false,
      source: "ToolsTrek server region",
      checkedAt: new Date().toISOString(),
      error: errorMessage(error),
      errorCode: error.message || error.code || "PROBE_FAILED",
      requestedUrl: target.url.href,
    });
  }
}
