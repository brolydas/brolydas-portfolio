import type { NextConfig } from "next";

// Hosting-only configuration: the supplied hero source and styles are unchanged.
const nextConfig: NextConfig = {
 output: "export",
 basePath: "/crew-colour",
 images: { unoptimized: true },
};
export default nextConfig;
