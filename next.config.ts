import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project. Without it, Next.js sees the
  // stray package-lock.json files in parent directories and may infer the
  // wrong root, which can break .env.local loading.
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
