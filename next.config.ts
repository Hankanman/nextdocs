import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const withMDX = createMDX({
  extension: /\.mdx?$/
});

const nextConfig: NextConfig = {
  output: "export" as const,
  images: { unoptimized: true },

  // Set to your repository name if deploying to GitHub Pages
  // Example: basePath: "/nextdocs", assetPrefix: "/nextdocs/"
  basePath: "",
  assetPrefix: "",

  pageExtensions: ["tsx", "mdx"]
};

export default withMDX(nextConfig);
