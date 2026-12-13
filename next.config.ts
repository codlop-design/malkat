import type { NextConfig } from "next";

const IMAGE_ORIGIN =
  process.env.NEXT_PUBLIC_IMAGE_ORIGIN ?? "malkat-dashboard.codlop.sa";

const nextConfig: NextConfig = {
  images: {
    // Next.js blocks private IP fetches by default; allow Laravel's local image host only in dev.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    remotePatterns: [
      {
        protocol: "https",
        hostname: IMAGE_ORIGIN,
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8000",
        pathname: "/**",
      },
    ],
  },

};

export default nextConfig;
