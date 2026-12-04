import type { NextConfig } from "next";

// Static export: the whole app is plain HTML/CSS/JS that runs in the browser.
// NEXT_PUBLIC_BASE_PATH is set when hosting under a sub-path, e.g. GitHub Pages
// (https://<user>.github.io/prezentownik_open → "/prezentownik_open").
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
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
