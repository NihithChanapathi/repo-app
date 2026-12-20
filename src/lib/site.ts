// The public address of the site, used for absolute URLs in link previews, robots.txt
// and sitemap.xml. Set NEXT_PUBLIC_SITE_URL in Vercel once a custom domain is live.
const FALLBACK_SITE_URL = "https://repo-app-omega.vercel.app";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_SITE_URL).replace(/\/+$/, "");
