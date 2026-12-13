import dns from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import { Readable, Transform, pipeline } from "node:stream";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";

// Node built-ins make this module server-only. Do not import it from Client Components.
if (typeof window !== "undefined") {
  throw new Error("safeFetch is available only in the Node.js server runtime.");
}

const DEFAULT_TIMEOUT_MS = 8_000;
const DEFAULT_MAX_BYTES = 2 * 1024 * 1024;
const DEFAULT_MAX_REDIRECTS = 5;
const IPV4_BLOCKED_CIDRS = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];
const IPV6_BLOCKED_CIDRS = [
  ["2001::", 23], // IETF protocol assignments, including Teredo
  ["2001:2::", 48], // benchmarking
  ["2001:db8::", 32], // documentation
  ["2002::", 16], // 6to4
  ["3fff::", 20], // documentation
  ["5f00::", 16], // segment-routing SIDs
];

export class SafeFetchError extends Error {
  constructor(code, message = code, options = {}) {
    super(message, options);
    this.name = "SafeFetchError";
    this.code = code;
  }
}

function ipv4ToBigInt(address) {
  const octets = address.split(".").map(Number);
  if (octets.length !== 4 || octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return null;
  }
  return octets.reduce((value, part) => (value << 8n) | BigInt(part), 0n);
}

function parseIpv6(address) {
  let value = address.toLowerCase().split("%", 1)[0];
  if (value.includes(".")) {
    const lastColon = value.lastIndexOf(":");
    const ipv4 = ipv4ToBigInt(value.slice(lastColon + 1));
    if (ipv4 === null) return null;
    const high = Number((ipv4 >> 16n) & 0xffffn).toString(16);
    const low = Number(ipv4 & 0xffffn).toString(16);
    value = `${value.slice(0, lastColon)}:${high}:${low}`;
  }

  const halves = value.split("::");
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - left.length - right.length;
  if ((halves.length === 1 && missing !== 0) || (halves.length === 2 && missing < 1)) return null;
  const parts = [...left, ...Array(missing).fill("0"), ...right];
  if (parts.length !== 8 || parts.some((part) => !/^[\da-f]{1,4}$/u.test(part))) return null;
  return parts.map((part) => Number.parseInt(part, 16));
}

function ipv6ToBigInt(address) {
  const parts = parseIpv6(address);
  if (!parts) return null;
  return parts.reduce((value, part) => (value << 16n) | BigInt(part), 0n);
}

function isInCidr(address, cidr, family) {
  const [network, prefix] = cidr;
  if (family === 4) {
    const value = ipv4ToBigInt(address);
    const networkValue = ipv4ToBigInt(network);
    if (value === null || networkValue === null) return false;
    const shift = 32n - BigInt(prefix);
    return (value >> shift) === (networkValue >> shift);
  }

  const value = ipv6ToBigInt(address);
  const networkValue = ipv6ToBigInt(network);
  if (value === null || networkValue === null) return false;
  const shift = 128n - BigInt(prefix);
  return (value >> shift) === (networkValue >> shift);
}

function mappedIpv4(address) {
  const parts = parseIpv6(address);
  if (!parts || parts.slice(0, 5).some(Boolean) || parts[5] !== 0xffff) return null;
  return `${parts[6] >> 8}.${parts[6] & 255}.${parts[7] >> 8}.${parts[7] & 255}`;
}

export function isPublicAddress(address) {
  const family = net.isIP(address);
  if (family === 4) return !IPV4_BLOCKED_CIDRS.some((cidr) => isInCidr(address, cidr, 4));
  if (family !== 6) return false;

  const embeddedIpv4 = mappedIpv4(address);
  if (embeddedIpv4) return isPublicAddress(embeddedIpv4);

  // Only globally allocated unicast space is eligible. This excludes ULA,
  // loopback, link-local, multicast, unspecified, and other non-global space.
  if (!isInCidr(address, ["2000::", 3], 6)) return false;
  return !IPV6_BLOCKED_CIDRS.some((cidr) => isInCidr(address, cidr, 6));
}

export async function resolvePublicAddress(hostname, timeoutMs = 5_000) {
  const normalizedHost = hostname.replace(/^\[|\]$/gu, "");
  const family = net.isIP(normalizedHost);
  const lookup = family
    ? Promise.resolve([{ address: normalizedHost, family }])
    : dns.lookup(normalizedHost, { all: true, verbatim: true });
  let timer;
  let addresses;
  try {
    addresses = await Promise.race([
      lookup,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new SafeFetchError("DNS_TIMEOUT")), Math.max(1, timeoutMs));
      }),
    ]);
  } catch (error) {
    if (error instanceof SafeFetchError) throw error;
    throw new SafeFetchError("DNS_LOOKUP_FAILED", "DNS lookup failed", { cause: error });
  } finally {
    clearTimeout(timer);
  }

  if (!addresses.length || addresses.some(({ address }) => !isPublicAddress(address))) {
    throw new SafeFetchError("PRIVATE_OR_RESERVED_ADDRESS");
  }
  return addresses[0];
}

function makeHeaders(headers, url) {
  const result = new Headers(headers);
  // Hop-by-hop headers and Host are controlled by this transport.
  for (const header of ["connection", "content-length", "host", "keep-alive", "proxy-authorization", "te", "trailer", "transfer-encoding", "upgrade"]) {
    result.delete(header);
  }
  result.set("host", url.host);
  if (!result.has("accept-encoding")) result.set("accept-encoding", "gzip, deflate, br");
  return result;
}

function makeDecoder(encoding) {
  switch (encoding?.trim().toLowerCase()) {
    case "gzip":
    case "x-gzip":
      return createGunzip();
    case "deflate":
      return createInflate();
    case "br":
      return createBrotliDecompress();
    default:
      return null;
  }
}

function makeLimiter(maxBytes) {
  let size = 0;
  return new Transform({
    transform(chunk, encoding, callback) {
      size += chunk.length;
      if (size > maxBytes) {
        callback(new SafeFetchError("RESPONSE_TOO_LARGE"));
        return;
      }
      callback(null, chunk);
    },
  });
}

function requestOnce(url, address, { method, headers, timeoutMs, maxBytes, signal }) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new SafeFetchError("REQUEST_ABORTED"));
      return;
    }

    const client = url.protocol === "https:" ? https : http;
    const headerObject = Object.fromEntries(makeHeaders(headers, url).entries());
    const hostname = url.hostname.replace(/^\[|\]$/gu, "");
    const options = {
      protocol: url.protocol,
      hostname,
      port: Number(url.port || (url.protocol === "https:" ? 443 : 80)),
      path: `${url.pathname}${url.search}`,
      method,
      headers: headerObject,
      family: address.family,
      // Pin domain-name lookups to the address already checked above. Literal
      // IPs bypass this hook in Node and still connect to the validated value.
      lookup: (_lookupHost, lookupOptions, callback) => {
        if (lookupOptions?.all) callback(null, [{ address: address.address, family: address.family }]);
        else callback(null, address.address, address.family);
      },
      servername: url.protocol === "https:" && !net.isIP(hostname) ? hostname : undefined,
      timeout: timeoutMs,
    };
    const request = client.request(options);
    let settled = false;
    let timer;
    const finishError = (error) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(error);
      }
    };
    const abort = () => request.destroy(new SafeFetchError("REQUEST_ABORTED"));
    signal?.addEventListener("abort", abort, { once: true });
    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
    };

    request.setTimeout(timeoutMs, () => request.destroy(new SafeFetchError("REQUEST_TIMEOUT")));
    timer = setTimeout(() => request.destroy(new SafeFetchError("REQUEST_TIMEOUT")), timeoutMs);
    request.once("error", (error) => {
      cleanup();
      finishError(error instanceof SafeFetchError ? error : new SafeFetchError("REQUEST_FAILED", "Outbound request failed", { cause: error }));
    });
    request.once("response", (incoming) => {
      if (settled) {
        incoming.destroy();
        return;
      }
      const responseHeaders = new Headers();
      for (const [name, value] of Object.entries(incoming.headers)) {
        if (value === undefined) continue;
        responseHeaders.set(name, Array.isArray(value) ? value.join(", ") : String(value));
      }
      const contentLength = Number(responseHeaders.get("content-length"));
      if (Number.isFinite(contentLength) && contentLength > maxBytes) {
        incoming.destroy();
        cleanup();
        finishError(new SafeFetchError("RESPONSE_TOO_LARGE"));
        return;
      }

      const status = incoming.statusCode || 502;
      const bodyless = method === "HEAD" || status === 204 || status === 205 || status === 304;
      let body = null;
      if (bodyless) {
        incoming.resume();
        incoming.once("end", cleanup);
      } else {
        const rawLimiter = makeLimiter(maxBytes);
        const decoded = makeDecoder(responseHeaders.get("content-encoding"));
        const decodedLimiter = decoded ? makeLimiter(maxBytes) : null;
        if (decoded) {
          responseHeaders.delete("content-encoding");
          responseHeaders.delete("content-length");
        }
        const stages = decoded
          ? [incoming, rawLimiter, decoded, decodedLimiter]
          : [incoming, rawLimiter];
        const output = pipeline(...stages, (error) => {
          cleanup();
          if (error) request.destroy(error);
        });
        body = Readable.toWeb(output);
      }

      settled = true;
      const response = new Response(body, { status, statusText: incoming.statusMessage, headers: responseHeaders });
      Object.defineProperty(response, "url", { value: url.href });
      resolve(response);
    });
    request.end();
  });
}

function validateUrl(input) {
  let url;
  try {
    url = input instanceof URL ? new URL(input.href) : new URL(input);
  } catch (error) {
    throw new SafeFetchError("INVALID_URL", "A valid absolute URL is required", { cause: error });
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new SafeFetchError("UNSUPPORTED_PROTOCOL");
  }
  if (url.username || url.password || !url.hostname) throw new SafeFetchError("INVALID_URL");
  return url;
}

export function createSafeFetch({ resolveAddress = resolvePublicAddress, request = requestOnce } = {}) {
  return async function safeFetch(input, options = {}) {
    const startedAt = Date.now();
    const timeoutMs = Math.max(1, Number(options.timeoutMs) || DEFAULT_TIMEOUT_MS);
    const maxBytes = Math.max(1, Number(options.maxBytes) || DEFAULT_MAX_BYTES);
    const maxRedirects = Math.max(0, Number.isInteger(options.maxRedirects) ? options.maxRedirects : DEFAULT_MAX_REDIRECTS);
    const redirect = options.redirect || "follow";
    if (redirect !== "follow" && redirect !== "manual") throw new SafeFetchError("INVALID_REDIRECT_MODE");

    let currentUrl = validateUrl(input);
    let requestHeaders = options.headers;
    let method = String(options.method || "GET").toUpperCase();

    for (let hop = 0; ; hop += 1) {
      if (options.signal?.aborted) throw new SafeFetchError("REQUEST_ABORTED");
      const remainingMs = timeoutMs - (Date.now() - startedAt);
      if (remainingMs <= 0) throw new SafeFetchError("REQUEST_TIMEOUT");
      let address;
      try {
        address = await resolveAddress(currentUrl.hostname, remainingMs);
      } catch (error) {
        if (hop > 0) throw new SafeFetchError("REDIRECT_BLOCKED", "Redirect destination could not be safely resolved", { cause: error });
        throw error;
      }
      if (!address || !isPublicAddress(address.address)) {
        throw new SafeFetchError(hop > 0 ? "REDIRECT_BLOCKED" : "PRIVATE_OR_RESERVED_ADDRESS");
      }
      const response = await request(currentUrl, address, {
        method,
        headers: requestHeaders,
        timeoutMs: Math.max(1, timeoutMs - (Date.now() - startedAt)),
        maxBytes,
        signal: options.signal,
      });

      const location = response.headers.get("location");
      const isRedirect = response.status >= 300 && response.status < 400 && location;
      if (!isRedirect || redirect === "manual") {
        if (response.url !== currentUrl.href) {
          Object.defineProperty(response, "url", { value: currentUrl.href, configurable: true });
        }
        return response;
      }
      if (hop >= maxRedirects) {
        await response.body?.cancel().catch(() => {});
        throw new SafeFetchError("TOO_MANY_REDIRECTS");
      }

      let nextUrl;
      try {
        nextUrl = validateUrl(new URL(location, currentUrl));
      } catch (error) {
        await response.body?.cancel().catch(() => {});
        throw new SafeFetchError("REDIRECT_BLOCKED", "Redirect destination is invalid or unsupported", { cause: error });
      }
      await response.body?.cancel().catch(() => {});
      if (nextUrl.origin !== currentUrl.origin) {
        const nextHeaders = new Headers(requestHeaders);
        nextHeaders.delete("authorization");
        nextHeaders.delete("cookie");
        nextHeaders.delete("proxy-authorization");
        requestHeaders = nextHeaders;
      }
      if ([301, 302, 303].includes(response.status) && method !== "HEAD") method = "GET";
      currentUrl = nextUrl;
    }
  };
}

export const safeFetch = createSafeFetch();
