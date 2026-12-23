import type { Metadata, Viewport } from "next";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

const SITE_ORIGIN = "https://noether-intuition-lab.aanisakrasniqi.chatgpt.site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "NOETHER — The Curiosity Engine",
  description: "Turn a question into a map you can think through and a world you can touch.",
  applicationName: "NOETHER",
  openGraph: {
    title: "NOETHER — The Curiosity Engine",
    description: "Turn a question into a map you can think through and a world you can touch.",
    type: "website",
    images: [{
      url: "/og-black-hole-v2.png",
      width: 1672,
      height: 941,
      alt: "NOETHER — a black hole lensing light through an interactive physics course",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NOETHER — The Curiosity Engine",
    description: "Turn a question into a map you can think through and a world you can touch.",
    images: ["/og-black-hole-v2.png"],
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#071014",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
