import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root: auto-detection walks up to the nearest lockfile,
  // so a stray lockfile in the parent monorepo dir breaks route serving.
  turbopack: {
    root: __dirname,
  },
  sassOptions: {
    // Lets SCSS modules resolve design-system imports without long relative paths,
    // e.g. `@use 'mixins/typography' as type;` or `@use 'tokens';`.
    loadPaths: ['src/styles'],
  },
};

export default nextConfig;
