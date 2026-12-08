import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  // Local production builds: parallel prerender workers can race Payload/SQLite and trip Next 16 workStore invariants.
  ...(!process.env.VERCEL
    ? {
        experimental: {
          staticGenerationMaxConcurrency: 1,
        },
      }
    : {}),
  turbopack: {
    root: process.cwd(),
  },
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  async redirects() {
    return [
      {
        source: "/accessibility-statement",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/blank",
        destination: "/",
        permanent: true,
      },
      {
        source: "/start",
        destination: "/start-project",
        permanent: true,
      },
      {
        source: "/book-online",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/service-page/online-strategy-session",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/work/spur",
        destination: "/work/spur-restaurant",
        permanent: true,
      },
    ];
  },
  serverExternalPackages: [
    "payload",
    "@payloadcms/db-postgres",
    "@payloadcms/db-sqlite",
    "sharp",
    // Remotion — contains native Rust compositor binaries; must not be bundled by Next.js
    "remotion",
    "@remotion/renderer",
    "@remotion/bundler",
    "@remotion/compositor-darwin-arm64",
    "@remotion/compositor-darwin-x64",
    "@remotion/compositor-linux-x64-gnu",
    "@remotion/compositor-linux-x64-musl",
    "@remotion/compositor-win32-x64-msvc",
  ],
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 240, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "kreatebydesign.com",
      },
      {
        protocol: "https",
        hostname: "www.kreatebydesign.com",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
};

export default withPayload(nextConfig);