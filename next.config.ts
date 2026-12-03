import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/sfax", destination: "/sfax/index.html" },
      { source: "/websample", destination: "/websample/index.html" },
    ];
  },
};

export default nextConfig;
