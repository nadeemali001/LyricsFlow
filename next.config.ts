import type { NextConfig } from "next";

const isElectron = process.env.NEXT_PUBLIC_BUILD_TARGET === "electron";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export for the Electron build
  ...(isElectron && {
    output: "export",
    // Relative asset paths so file:// protocol works in Electron
    assetPrefix: ".",
    trailingSlash: true,
  }),
};

export default nextConfig;
