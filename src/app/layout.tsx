import type { Metadata, Viewport } from "next";
import "./globals.css";
import { APP_NAME, APP_TAGLINE } from "@/config/app";
import Link from "next/link";
import Header from "@/components/Header";
import { SITE_URL } from "@/lib/site";

// Everything depends on the signed-in student, so always render on request.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${APP_NAME} — student marketplace`, template: `%s · ${APP_NAME}` },
  description: APP_TAGLINE,
  // Link previews. The preview image comes from src/app/opengraph-image.tsx.
  openGraph: {
    type: "website",
    siteName: APP_NAME,
    title: `${APP_NAME} — student marketplace`,
    description: APP_TAGLINE,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_NAME} — student marketplace`,
    description: APP_TAGLINE,
  },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-neutral-50 text-neutral-900 font-sans">
        <Header />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
        <footer className="mx-auto w-full max-w-5xl px-4 py-6 text-xs text-neutral-500">
          {APP_NAME} is run by students, for students. Meet in public campus spots and never pay
          for tickets or passes before verifying the transfer.
          <nav className="mt-2 flex gap-4">
            <Link href="/terms" className="hover:text-neutral-900">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-neutral-900">
              Privacy
            </Link>
          </nav>
        </footer>
      </body>
    </html>
  );
}
