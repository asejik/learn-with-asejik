import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/lib/config";
import { PWARegister } from "@/components/pwa/PWARegister";

// Headline font only: one weight, upright and italic, so the cost stays small
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["700"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

// Reading font, as on asejik.com: one variable file (about 36 KB) covers every weight
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const viewport: Viewport = {
  themeColor: "#fbf8f2",
  width: "device-width",
  initialScale: 1,
  // No maximumScale or userScalable: learners must be able to pinch-zoom into drawings and text
};

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  manifest: "/manifest.json",
  // The card shown when a link is pasted into WhatsApp, X or LinkedIn
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: "Short interactive lessons. Free, no account, works offline.",
    url: siteConfig.url,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Learn with Asejik: learn by doing, one screen at a time" }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: "Short interactive lessons. Free, no account, works offline.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${dmSans.variable} font-sans min-h-screen antialiased flex flex-col`}>
        {/* First on every page: lets keyboard learners jump past the header and filters */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:inline-flex focus:items-center focus:min-h-tap focus:px-4 rounded-xl bg-brand-400 text-slate-900 font-semibold border-2 border-slate-900 shadow-pop-sm"
        >
          Skip to content
        </a>
        {children}
        <PWARegister />
      </body>
    </html>
  );
}
