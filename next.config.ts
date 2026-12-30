import type { NextConfig } from "next";

// The site is built once into plain files (folder out), which any host can serve.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // One 404 page for both languages, because each language has its own root layout
  experimental: { globalNotFound: true },
};

export default nextConfig;
