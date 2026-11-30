import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // WHY standalone: Generates a minimal server output that includes only
  // what's needed to run the app. This is what the Dockerfile's runner
  // stage copies — resulting in a ~5x smaller Docker image.
  output: "standalone",

  // WHY: Strict mode helps catch potential React issues during development.
  // It runs effects twice in dev to surface side effect bugs.
  reactStrictMode: true,

  // Image domains for next/image optimization
  // Add external image domains here if needed in future
  images: {
    formats: ["image/avif", "image/webp"],
    // WHY avif + webp: Modern formats that are 40-50% smaller than JPEG/PNG
    // with the same visual quality
  },

  // WHY: Enable experimental server actions (required for Next.js 15)
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000"],
    },
  },
};

export default nextConfig;
