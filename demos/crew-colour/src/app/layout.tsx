import type { Metadata, Viewport } from "next";
import { Gloock, Onest, Spline_Sans_Mono } from "next/font/google";
import "./archive.css";

/** Gloock (a high-contrast serif) for her name and the headings, Onest for text, Spline Sans Mono for the build's labels */
const display = Gloock({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });
const sans = Onest({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = { title: "Saketh Godavarthi — Games & Machine Intelligence", description: "An illustrated field archive of interactive games, computer vision and experiments by Saketh Godavarthi. Exploring game testing and AI integration." };
export const viewport: Viewport = { themeColor: "#e8dfca" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
