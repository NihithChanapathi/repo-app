import type { NextConfig } from "next";

// ---------------------------------------------------------------------------
// Security headers
//
// These HTTP headers are sent with every page and tell the browser to turn on
// extra protections. The most important one is the Content-Security-Policy
// (CSP): an allow-list of where scripts, images and network requests may come
// from. If an attacker manages to inject a <script> pointing at their own
// server, the browser refuses to load it.
//
// Docs: node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md
// ---------------------------------------------------------------------------

const isDev = process.env.NODE_ENV === "development";
// Vercel sets VERCEL_ENV to "preview" for pull-request deployments. Those show
// the Vercel Toolbar (comments, etc.), which loads from vercel.live.
const isPreview = process.env.VERCEL_ENV === "preview";

// The Supabase project URL (e.g. https://abc.supabase.co), read at build time.
// The browser talks to it directly for auth, database queries, photo uploads
// (https) and realtime chat (wss = secure WebSocket).
function supabaseOrigins(): { https: string; wss: string } | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return null;
  try {
    const { host } = new URL(raw);
    return { https: `https://${host}`, wss: `wss://${host}` };
  } catch {
    return null;
  }
}

const supabase = supabaseOrigins();
const vercelLive = isPreview ? ["https://vercel.live"] : [];

const csp: Record<string, string[]> = {
  "default-src": ["'self'"],
  // Next.js injects small inline <script> tags to start the page, so
  // 'unsafe-inline' is needed unless we switch to per-request nonces.
  // 'unsafe-eval' is only needed by `next dev` (React debugging), never in production.
  "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : []), ...vercelLive],
  "style-src": ["'self'", "'unsafe-inline'"],
  // Listing photos are served from Supabase Storage. data: and blob: cover
  // previews of photos picked in the Sell form before upload.
  "img-src": ["'self'", "data:", "blob:", ...(supabase ? [supabase.https] : []), ...vercelLive],
  "font-src": ["'self'", ...vercelLive],
  // Where fetch() and WebSockets may connect. `next dev` also needs a local
  // WebSocket for hot reloading.
  "connect-src": [
    "'self'",
    ...(supabase ? [supabase.https, supabase.wss] : []),
    ...(isDev ? ["ws://localhost:*"] : []),
    ...(isPreview ? ["https://vercel.live", "wss://ws-us3.pusher.com"] : []),
  ],
  "frame-src": isPreview ? ["https://vercel.live"] : ["'none'"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  // Nobody may embed our pages in an <iframe> (stops "clickjacking").
  "frame-ancestors": ["'none'"],
  ...(isDev ? {} : { "upgrade-insecure-requests": [] }),
};

const contentSecurityPolicy = Object.entries(csp)
  .map(([directive, sources]) => [directive, ...sources].join(" "))
  .join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Always use HTTPS for this site for the next two years, subdomains included.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Don't let the browser guess file types (stops some upload tricks).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send only our domain (not full URLs) to other sites when following links.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // We never need the camera, microphone or location.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Older-browser version of frame-ancestors 'none'.
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
