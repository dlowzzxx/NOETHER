import type { Metadata, Viewport } from "next";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "NOETHER — turn intuition into an experiment",
  description:
    "A scientific-thinking instrument where learners preserve an intuition, predict before reveal, and revise only after deterministic evidence.",
  applicationName: "NOETHER",
  openGraph: {
    title: "NOETHER — turn intuition into an experiment",
    description:
      "Your words contain more than one universe. Separate them, predict, test, and revise.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "NOETHER — turn intuition into an experiment",
    description:
      "Your words contain more than one universe. Separate them, predict, test, and revise.",
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#090b10",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
