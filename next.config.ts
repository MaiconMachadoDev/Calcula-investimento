import type { NextConfig } from "next";

/** Usado no deploy do GitHub Pages (project site). Em local, fica vazio. */
const basePath = process.env.PAGES_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
