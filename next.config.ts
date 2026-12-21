import type { NextConfig } from "next";

// Real backend address. The browser calls /backend/... on this same site and Next.js forwards it here,
// so the backend's CORS settings can never block the site.
const BACKEND = (process.env.NEXT_PUBLIC_API_URL || "https://hrms-backend-1-cvmd.onrender.com/api").replace(/\/$/, "");

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    return [{ source: "/backend/:path*", destination: `${BACKEND}/:path*` }];
  },
  // Let other devices on the local network (phone, another PC) open the dev server
  allowedDevOrigins: ["10.150.50.23", "10.150.50.*"],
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
