import "@shop-app/env/web";
import type { NextConfig } from "next";

import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = dirname(fileURLToPath(import.meta.url));
const workspaceRoot = resolve(appDir, "../..");
const turbopackRoot = existsSync(join(workspaceRoot, "packages")) ? workspaceRoot : appDir;

const nextConfig: NextConfig = {
  // The badge covers the dashboard account menu. Errors still show.
  devIndicators: false,
  typedRoutes: true,
  reactCompiler: true,
  turbopack: {
    root: turbopackRoot,
  },
  images: {
    // Storefront photos are pre-sized WebP files (~60 KB each). Serving them as they
    // are avoids blank cards while the optimizer resizes each one on first view.
    unoptimized: true,
  },
  output: "standalone",
  outputFileTracingRoot: workspaceRoot,
};

export default nextConfig;
