import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Newsreader } from "next/font/google";
import "./globals.css";
import { APP_NAME, APP_TAGLINE, BRAND_COLORS } from "@/config/app";
import Header from "@/components/Header";
import { SITE_URL } from "@/lib/site";

// Downloaded at build time and served from our own domain.
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken" });
const newsreader = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-newsreader" });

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

export const viewport: Viewport = { themeColor: BRAND_COLORS.paper, width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${hanken.variable} ${newsreader.variable} h-full overflow-x-clip antialiased`}>
      <body className="flex min-h-full flex-col overflow-x-clip font-sans">
        <Header />
        <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col px-5 py-6 sm:px-8">{children}</main>
        <footer className="mx-auto w-full max-w-[1200px] px-5 py-8 text-sm text-soft sm:px-8">
          <p className="max-w-[60ch]">
            {APP_NAME} is run by students, for students. Meet in public campus spots and never pay for
            tickets or passes before verifying the transfer.
          </p>
        </footer>
      </body>
    </html>
  );
}
