import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV !== "production",
});

const nextConfig: NextConfig = {
  // Serwist uses webpack; empty turbopack satisfies Next.js 16 when dev runs without --webpack.
  turbopack: {},
};

export default withSerwist(nextConfig);
