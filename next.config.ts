import type { NextConfig } from "next";

const IMAGE_ORIGIN =
  process.env.NEXT_PUBLIC_IMAGE_ORIGIN ?? "malkat-dashboard.codlop.sa";
const REMOTE_IMAGE_HOSTS = Array.from(
  new Set([IMAGE_ORIGIN, "malkat-dashboard.codlop.sa"]),
);

const nextConfig: NextConfig = {
  images: {
    // Next.js blocks private IP fetches by default; allow Laravel's local image host only in dev.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    remotePatterns: [
      ...REMOTE_IMAGE_HOSTS.map((hostname) => ({
        protocol: "https" as const,
        hostname,
        pathname: "/**",
      })),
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
