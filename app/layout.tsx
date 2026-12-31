import type { Metadata } from "next";
import "./globals.css";
import "../src/styles.css";
import "../src/tokens.css";
import "../src/brand.css";
import "../src/hero-loader.css";
import "../src/chapters.css";
import "../src/gallery.css";
import "../src/dedication.css";
import "lenis/dist/lenis.css";

const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://bebra-jubilee-weeding-keepsake.vercel.app");

export const metadata: Metadata = {
  metadataBase: siteUrl,
  alternates: { canonical: "/" },
  title: "Bebra & Jubilee — A Beautiful Becoming",
  description:
    "Two lives. One covenant. A lifetime of becoming. A wedding keepsake made with love for Pastors Bebra and Jubilee Alamene.",
  openGraph: {
    type: "website",
    url: "/",
    title: "Bebra & Jubilee — A Beautiful Becoming",
    description: "Two lives. One covenant. A lifetime of becoming. A wedding keepsake made with love.",
    siteName: "A Beautiful Becoming",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/kb-monogram.png", apple: "/kb-monogram.png" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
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
      <body>{children}</body>
    </html>
  );
}
