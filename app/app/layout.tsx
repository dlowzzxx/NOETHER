import type { Metadata, Viewport } from "next";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "NOETHER — The Museum of Testable Answers",
  description:
    "An interactive science museum where learners predict before reveal and keep GPT proposals, models, and evidence visibly separate.",
  applicationName: "NOETHER",
  openGraph: {
    title: "NOETHER — The Museum of Testable Answers",
    description:
      "Predict first. Reveal the model. Keep the difference.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "NOETHER — The Museum of Testable Answers",
    description:
      "Predict first. Reveal the model. Keep the difference.",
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
