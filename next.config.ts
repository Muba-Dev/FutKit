import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PWA can be added via Serwist/next-pwa once service worker is configured.
  // Keep config minimal and compatible with static assets + Supabase storage.
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
