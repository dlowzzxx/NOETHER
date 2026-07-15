import type { Metadata, Viewport } from "next";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

const SITE_ORIGIN = "https://noether-intuition-lab.aanisakrasniqi.chatgpt.site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "NOETHER — The Museum of Testable Answers",
  description:
    "An interactive science museum where learners predict before reveal and keep GPT proposals, models, and evidence visibly separate.",
  applicationName: "NOETHER",
  openGraph: {
    title: "NOETHER — The Museum of Testable Answers",
    description: "Predict first. Reveal the model. Keep the difference.",
    type: "website",
    images: [{
      url: "/og.png",
      width: 1731,
      height: 909,
      alt: "NOETHER — The Museum of Testable Answers",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NOETHER — The Museum of Testable Answers",
    description: "Predict first. Reveal the model. Keep the difference.",
    images: ["/og.png"],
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
