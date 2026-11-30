import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // WHY standalone: Generates a minimal server output that includes only
  // what's needed to run the app. This is what the Dockerfile's runner
  // stage copies — resulting in a ~5x smaller Docker image.
  output: "standalone",

  // WHY: Strict mode catches potential React issues during development.
  // It runs effects twice in dev to surface side effect bugs.
  reactStrictMode: true,

  // Image optimization settings
  images: {
    formats: ["image/avif", "image/webp"],
    // WHY avif + webp: 40–50% smaller than JPEG/PNG at equal visual quality.
  },

  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3000",
        "buddie.appwrite.network",
      ],
    },
  },
};

export default nextConfig;
