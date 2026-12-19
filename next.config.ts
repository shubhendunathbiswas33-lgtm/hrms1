import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  devIndicators: false, // hides the "Rendering…" badge in dev mode
  cacheComponents: true,
  partialPrefetching: true,
  // The app is client-rendered behind a login gate, so only validate segments that opt in with `instant`
  experimental: { instantInsights: { validationLevel: "manual-warning" } },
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
