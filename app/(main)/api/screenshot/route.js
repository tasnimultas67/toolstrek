import { NextResponse } from "next/server";
import { checkApiRateLimit } from "../../../../lib/apiRateLimit.js";
import { resolvePublicAddress, safeFetch } from "../../../../lib/safeFetch.js";

// The Microlink capture can legitimately take a while, but we must return our
// own JSON 504 before the platform's hard kill (which would produce an HTML
// error page instead).
export const runtime = "nodejs";
export const maxDuration = 60;

const MICROLINK_BASE = "https://api.microlink.io/";
// Parameters that are private to our proxy and must NOT be forwarded to Microlink
const PROXY_ONLY_PARAMS = new Set(["image_url"]);

/**
 * GET /api/screenshot
 *
 * Mode 1 – Image proxy: ?image_url=<cdnUrl>
 *   Fetches a remote image on the server side and streams it back same-origin.
 *   Bypasses browser CORS tainting and client-side adblockers.
 *
 * Mode 2 – Capture proxy: all other params forwarded to Microlink JSON API.
 *   Returns the full Microlink JSON response so the client can read screenshot.url.
 */
export async function GET(request) {
  const rateLimitResponse = checkApiRateLimit(request, { limit: 12 });
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const { searchParams } = new URL(request.url);

    // ── Mode 1: Raw image proxy ───────────────────────────────────────────────
    const imageUrl = searchParams.get("image_url");
    if (imageUrl) {
      // Basic allow-list: only proxy microlink CDN URLs
      let parsedImageUrl;
      try {
        parsedImageUrl = new URL(imageUrl);
      } catch {
        return NextResponse.json({ error: "Invalid image_url" }, { status: 400 });
      }
      const imageHost = parsedImageUrl.hostname.toLowerCase();
      if (parsedImageUrl.protocol !== "https:" || !(imageHost === "microlink.io" || imageHost.endsWith(".microlink.io"))) {
        return NextResponse.json({ error: "Forbidden image host" }, { status: 403 });
      }

      try {
        const imgRes = await safeFetch(imageUrl, { timeoutMs: 30_000, maxBytes: 8 * 1024 * 1024 });
        if (!imgRes.ok) {
          return NextResponse.json({ error: `Image provider returned HTTP ${imgRes.status}.` }, { status: imgRes.status });
        }
        const blob = await imgRes.arrayBuffer();
        return new Response(blob, {
          headers: {
            "Content-Type": imgRes.headers.get("Content-Type") ?? "image/png",
            "Cache-Control": "public, max-age=300",
            "Access-Control-Allow-Origin": "*",
          },
        });
      } catch (err) {
        console.error("[screenshot/route] Image proxy failed:", err);
        if (err.code === "REQUEST_TIMEOUT" || err.name === "AbortError") {
          return NextResponse.json({ error: "Image download timed out" }, { status: 504 });
        }
        return NextResponse.json({ error: "Could not retrieve this image." }, { status: 502 });
      }
    }

    // ── Mode 2: Microlink capture proxy ──────────────────────────────────────
    const targetUrl = searchParams.get("url");
    if (!targetUrl) {
      return NextResponse.json({ error: "Missing required 'url' parameter." }, { status: 400 });
    }

    // The capture provider performs the actual target request. Reject invalid
    // and non-public targets before forwarding them. Microlink still controls
    // its own DNS resolution and redirects, which this proxy cannot pin.
    let parsedTargetUrl;
    try {
      parsedTargetUrl = new URL(targetUrl);
      if ((parsedTargetUrl.protocol !== "http:" && parsedTargetUrl.protocol !== "https:") || parsedTargetUrl.username || parsedTargetUrl.password) {
        throw new Error("INVALID_TARGET_URL");
      }
      await resolvePublicAddress(parsedTargetUrl.hostname, 5000);
    } catch (error) {
      console.warn("[screenshot/route] Rejected invalid or non-public capture target:", error.code || error.message);
      return NextResponse.json({ error: "Enter a valid public HTTP or HTTPS URL to capture." }, { status: 400 });
    }

    // Build Microlink URL, stripping our private-only params
    const microlinkUrl = new URL(MICROLINK_BASE);
    searchParams.forEach((value, key) => {
      if (!PROXY_ONLY_PARAMS.has(key)) {
        microlinkUrl.searchParams.set(key, value);
      }
    });

    let mlResponse;
    try {
      // Microlink can take a while for a full-page capture, but stay comfortably
      // below maxDuration so we can return a friendly JSON timeout instead.
      mlResponse = await safeFetch(microlinkUrl.toString(), {
        timeoutMs: 55_000,
        maxBytes: 2 * 1024 * 1024,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        },
      });
    } catch (err) {
      console.error("[screenshot/route] Capture provider failed:", err);
      if (err.code === "REQUEST_TIMEOUT" || err.name === "AbortError") {
        return NextResponse.json(
          { error: "Capture timed out. Try reducing the render delay or capturing a simpler page." },
          { status: 504 }
        );
      }
      return NextResponse.json({ error: "Screenshot capture failed. Please try again." }, { status: 502 });
    }

    if (!mlResponse.ok) {
      return NextResponse.json(
        { error: `Screenshot engine returned HTTP ${mlResponse.status}.` },
        { status: mlResponse.status }
      );
    }

    const data = await mlResponse.json();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });

  } catch (error) {
    console.error("[screenshot/route] Unhandled error:", error);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
