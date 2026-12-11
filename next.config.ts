import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The account page is now the garage.
  redirects: async () => [{ source: "/dashboard", destination: "/studio/garage", permanent: true }],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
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
