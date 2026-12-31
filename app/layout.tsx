import type { Metadata } from "next";
import "./globals.css";
import "../src/styles.css";
import "../src/tokens.css";
import "../src/brand.css";
import "../src/hero-loader.css";
import "../src/chapters.css";
import "../src/gallery.css";
import "../src/dedication.css";
import "../src/phase15.css";
import "lenis/dist/lenis.css";
import BackgroundMusic from "../src/components/background-music";
import { existsSync } from "node:fs";
import { join } from "node:path";

const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://bebra-jubilee-weeding-keepsake.vercel.app");

export const metadata: Metadata = {
  metadataBase: siteUrl,
  alternates: { canonical: siteUrl.toString() },
  title: "Bebra & Jubilee — A Beautiful Becoming",
  description:
    "Two lives. One covenant. A lifetime of becoming. A wedding keepsake made with love for Pastors Bebra and Jubilee Alamene.",
  openGraph: {
    type: "website",
    url: "/",
    title: "Bebra & Jubilee — A Beautiful Becoming",
    description: "Two lives. One covenant. A lifetime of becoming. A wedding keepsake made with love.",
    siteName: "A Beautiful Becoming",
    images: [{ url: new URL("/opengraph-image", siteUrl).toString(), width: 1200, height: 630, alt: "Bebra and Jubilee, their wedding keepsake" }],
  },
  twitter: { card: "summary_large_image", title: "Bebra & Jubilee - A Beautiful Becoming", description: "A wedding keepsake made with love for Pastors Bebra and Jubilee Alamene.", images: [new URL("/opengraph-image", siteUrl).toString()] },
  icons: { icon: "/kb-monogram.png", apple: "/kb-monogram.png" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Manrope:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}<BackgroundMusic enabled={existsSync(join(process.cwd(), "public", "music", "make-you-feel-my-love.m4a"))} /></body>
    </html>
  );
}
