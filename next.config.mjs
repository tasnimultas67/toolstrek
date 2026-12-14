/** @type {import('next').NextConfig} */
import { createRequire } from "node:module";

const withBundleAnalyzer =
  process.env.ANALYZE === "true"
    ? createRequire(import.meta.url)("@next/bundle-analyzer")({
        enabled: true,
        openAnalyzer: false,
        analyzerMode: "static",
      })
    : (config) => config;

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "tasnimul.vercel.app" },
      { protocol: "https", hostname: "unsplash.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "plus.unsplash.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },

  // Turbopack configuration
  turbopack: {},

  // qpdf-wasm uses SharedArrayBuffer-backed WebAssembly memory. The unlocker
  // route must be cross-origin isolated so its pthread workers can receive
  // those buffers. Keep the isolation scoped to this one tool and its assets.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(self), microphone=(self), geolocation=(self), clipboard-read=(self), clipboard-write=(self), display-capture=(self)",
          },
          {
            key: "Content-Security-Policy-Report-Only",
            value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' https: blob:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' data: blob: https: wss:; worker-src 'self' blob: data:; child-src 'self' blob: data: https:; frame-src 'self' blob: https:; media-src 'self' blob: data: https:",
          },
        ],
      },
      {
        source: "/tools/pdf-unlocker",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
        ],
      },
      {
        source: "/qpdf/:path*",
        headers: [
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/transformers/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },

  // ⚠️ Do NOT add `outputFileTracingExcludes` for node_modules here.
  // The Route Handlers under `app/(main)/api/*` rely on Next.js tracing their
  // runtime dependencies into each function bundle. Excluding node_modules
  // strips the `next/dist/compiled/*` runtime the handlers require, so every
  // function crashed on the platform (HTTP 500 on all /api/* routes) while the
  // pre-rendered pages kept working. Leave the tracing defaults in place.

  // Keep Webpack as a fallback/parallel config
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default withBundleAnalyzer(nextConfig);
