import { sitePath } from "@/lib/site-path";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/jost";
import "./globals.css";

const SITE_ORIGIN = process.env.NEXT_PUBLIC_SITE_ORIGIN ?? "https://noether-intuition-lab.aanisakrasniqi.chatgpt.site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "Noether",
  description: "Physics you can play with: fly into a black hole, go around the Moon, and break the rules of gravity.",
  applicationName: "Noether",
  icons: { icon: sitePath("/favicon.svg") },
  openGraph: {
    title: "Noether",
    description: "Physics you can play with: fly into a black hole, go around the Moon, and break the rules of gravity.",
    type: "website",
    images: [{
      url: sitePath("/og-black-hole-v2.png"),
      width: 1672,
      height: 941,
      alt: "A black hole bending the light around it",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Noether",
    description: "Physics you can play with: fly into a black hole, go around the Moon, and break the rules of gravity.",
    images: [sitePath("/og-black-hole-v2.png")],
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#170b22" }],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
