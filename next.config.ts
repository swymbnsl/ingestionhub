import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pino", "bullmq", "ioredis"],
  turbopack: {},
};

export default nextConfig;
