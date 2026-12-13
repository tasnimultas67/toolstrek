import net from "node:net";

const DEFAULT_LIMIT = 60;
const DEFAULT_WINDOW_MS = 60_000;
const MAX_BUCKETS = 20_000;
const buckets = new Map();
let lastPrunedAt = 0;

function getClientIp(request) {
  // Vercel overwrites these forwarding headers at its edge. In other hosting
  // environments, configure only trusted proxies to set the same headers.
  const forwarded = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "";
  const candidate = forwarded.split(",", 1)[0].trim();
  return net.isIP(candidate) ? candidate.toLowerCase() : "unknown";
}

function pruneExpired(now) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
  if (buckets.size > MAX_BUCKETS) {
    const oldest = [...buckets.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt);
    for (const [key] of oldest.slice(0, buckets.size - MAX_BUCKETS)) buckets.delete(key);
  }
}

/**
 * Best-effort per-process API limiter. Serverless instances do not share state.
 * Returns a 429 Response when limited, otherwise null.
 */
export function checkApiRateLimit(request, { limit = DEFAULT_LIMIT, windowMs = DEFAULT_WINDOW_MS } = {}) {
  const now = Date.now();
  if (now - lastPrunedAt >= 30_000 || buckets.size > MAX_BUCKETS / 2) {
    pruneExpired(now);
    lastPrunedAt = now;
  }

  const pathname = new URL(request.url).pathname;
  const key = `${pathname}:${getClientIp(request)}`;
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;
  const headers = {
    "Cache-Control": "no-store",
    "X-RateLimit-Limit": String(limit),
    "X-RateLimit-Remaining": String(Math.max(0, limit - bucket.count)),
  };
  if (bucket.count > limit) {
    headers["Retry-After"] = String(Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)));
    return Response.json({ error: "Too many requests. Please try again shortly." }, { status: 429, headers });
  }
  return null;
}
