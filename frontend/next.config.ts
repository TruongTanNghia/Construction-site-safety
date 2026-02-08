import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Allow images from backend
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/alerts/**",
      },
    ],
  },
  // Disable strict mode for WebSocket
  reactStrictMode: false,
};

export default nextConfig;
