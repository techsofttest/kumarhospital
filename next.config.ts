import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  images: {
        formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        port:"8000",
        protocol: "http",
        hostname: "127.0.0.1",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "www.techsoftwebsolutions.com/",
        pathname: "/techsoft/demo/kumarhospital/public/uploads/**",
      },
      
      {
        protocol: "https",
        hostname: "**",
        pathname: "/techsoft/demo/kumarhospital/public/uploads/**",
      },
    ],
  qualities: [25, 50, 75, 80, 100],
  },
  // experimental: {
  //   agentFeedback: true,
  // },
  // cacheComponents: true,
  // partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
