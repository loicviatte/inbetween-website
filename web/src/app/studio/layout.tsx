import type { Metadata } from "next";
import { Michroma, Outfit } from "next/font/google";
import { Toaster } from "@/components/studio/Toaster";
import "./studio.css";

// Dome type: Outfit for everything, Michroma only for big numbers.
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
  variable: "--font-outfit",
});
const michroma = Michroma({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-michroma",
});

export const metadata: Metadata = {
  title: "InBetween Studio",
  // Demo dashboard with mock data: keep it out of search engines.
  robots: { index: false, follow: false },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`studio ${outfit.variable} ${michroma.variable}`}>
      {children}
      <Toaster />
    </div>
  );
}
