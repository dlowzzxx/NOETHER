import type { NextConfig } from "next";

// `npm run build:pages` builds the site for a folder of a domain, then saves it as plain files for GitHub Pages.
const nextConfig: NextConfig = process.env.NOETHER_STATIC
  ? { basePath: process.env.NEXT_PUBLIC_BASE_PATH, trailingSlash: true }
  : {};

export default nextConfig;
