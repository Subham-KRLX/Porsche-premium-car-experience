import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "images.drivespark.com",
      },
      {
        protocol: "https",
        hostname: "content-hub.imgix.net",
      },
      {
        protocol: "https",
        hostname: "images.ctfassets.net",
      },
      {
        protocol: "https",
        hostname: "opinari-drivers.com",
      },
      {
        protocol: "https",
        hostname: "shop.porsche.com",
      },
    ],
  },
};
export default nextConfig;
