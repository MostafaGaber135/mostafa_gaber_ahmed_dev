import type { NextConfig } from "next";

// "export" builds a fully static site into /out that any server can host
// (Nginx, Apache, cPanel, Netlify, Vercel...). Every page is pre-rendered HTML,
// which is the best case for SEO.
// If you prefer running it as a Node server, remove `output` and use `npm start`.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
