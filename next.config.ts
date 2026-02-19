import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// A05: Security misconfiguration — security response headers
const securityHeaders = [
  // A01: Clickjacking protection
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // A05: Prevent MIME sniffing
  { key: "X-Content-Type-Options", value: "nosniff" },
  // A02: Limit referrer information
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // A05: Disable unnecessary browser features
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // A02: Force HTTPS in production (2 years)
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  // A03: Content Security Policy
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Next.js hydration requires 'unsafe-inline'; dev mode also needs 'unsafe-eval' for HMR
      isDev
        ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
        : "script-src 'self' 'unsafe-inline'",
      // MapLibre injects styles at runtime
      "style-src 'self' 'unsafe-inline'",
      // OAuth provider avatars; data: and blob: for map sprites/icons
      "img-src 'self' data: blob: https://lh3.googleusercontent.com https://avatars.githubusercontent.com https://graph.microsoft.com",
      // All tile/API requests go through our proxy — only self needed
      "connect-src 'self'",
      // next/font downloads fonts at build time and serves them locally
      "font-src 'self'",
      // MapLibre spins up web workers via blob: URLs
      "worker-src blob:",
      "child-src blob:",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  devIndicators: false,
  // Standalone output bundles a self-contained server for Electron production packaging
  output: "standalone",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "graph.microsoft.com" },
      { protocol: "https", hostname: "*.microsoftonline.com" },
    ],
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
