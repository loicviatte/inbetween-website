import type { Metadata } from "next";
import { Michroma, Outfit } from "next/font/google";
import { meta } from "@/content/home";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import "./globals.css";

// Dome type, one CSS variable per font so the brand font can be swapped in one line:
// --font-sans (Outfit) for all text, --font-num (Michroma) for figures only.
// Self-hosted at build time by next/font.
const sans = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
  variable: "--font-sans",
});
const num = Michroma({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-num",
});

const DESCRIPTION = meta.description;

export const metadata: Metadata = {
  metadataBase: new URL("https://useinbetween.com"),
  title: meta.title,
  description: DESCRIPTION,
  icons: { icon: "/favicon-icon.png" },
  openGraph: {
    type: "website",
    siteName: "InBetween",
    url: "https://useinbetween.com",
    title: meta.title,
    description: DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: meta.title,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${num.variable}`}>
      <body suppressHydrationWarning>
        {children}
        <SiteAnalytics />
      </body>
    </html>
  );
}
