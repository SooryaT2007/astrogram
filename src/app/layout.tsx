import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Astrospace — Social Network for Space & Astronomy",
  description:
    "Explore deep-sky astrophotography, mission dispatches, and stargazing logs on a mobile-first cosmic social platform.",
  applicationName: "Astrospace",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Astrospace",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="cosmic-canvas relative min-h-dvh text-slate-100 selection:bg-cyan-400/30 selection:text-cyan-100">
        <div
          aria-hidden="true"
          className="cosmic-gif-backdrop pointer-events-none fixed inset-0 z-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-black/70 via-black/55 to-black/85"
        />
        <div
          aria-hidden="true"
          className="starfield-layer starfield-twinkle pointer-events-none fixed inset-0 z-0 opacity-60"
        />
        <div className="relative z-10 min-h-dvh">{children}</div>
      </body>
    </html>
  );
}
