import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*.(png|jpg|jpeg|webp)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
    ];
  },
  /* config options here */
  allowedDevOrigins: ["172.31.32.1"],
};

export default nextConfig;
