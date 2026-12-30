import type { NextConfig } from "next";

const IMAGE_ORIGIN =
  process.env.NEXT_PUBLIC_IMAGE_ORIGIN ?? "malkat-dashboard.codlop.sa";

const nextConfig: NextConfig = {
  
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "malkat-dashboard.codlop.sa",
        pathname: "/**",
      },
      ...(IMAGE_ORIGIN !== "malkat-dashboard.codlop.sa"
        ? [
            {
              protocol: "https" as const,
              hostname: IMAGE_ORIGIN,
              pathname: "/**",
            },
          ]
        : []),
      {
        protocol: "http",
        hostname: "127.0.0.1",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        pathname: "/**",
      },
    ],
  },

  async rewrites() {
    const API_PROXY_TARGET =
      process.env.API_PROXY_TARGET ?? "https://malkat-dashboard.codlop.sa";

    return [
      // Proxy Sanctum endpoints so csrf-cookie stays same-origin on localhost.
      {
        source: "/sanctum/:path*",
        destination: `${API_PROXY_TARGET}/sanctum/:path*`,
      },
      // Proxy auth API only; keep non-auth endpoints using their original API URL.
      {
        source: "/auth-api/:path*",
        destination: `${API_PROXY_TARGET}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
