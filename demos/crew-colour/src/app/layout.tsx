import type { Metadata, Viewport } from "next";
import { Onest, Spline_Sans_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./archive.css";
import "./studio.css";

const display = localFont({ src: "../../../../fonts/nohemi.ttf", weight: "100 900", variable: "--font-display", display: "swap" });
const sans = Onest({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = { title: "Broly Das — Games, Design & Machine Intelligence", description: "An illustrated field archive of game testing, interface design and computer vision by Broly Das. Exploring game testing and AI integration." };
export const viewport: Viewport = { themeColor: "#f3f4f2" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
