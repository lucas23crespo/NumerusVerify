import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    // Pin the workspace root: Next otherwise walks up and finds unrelated
    // lockfiles above the repo.
    root: fileURLToPath(new URL('../..', import.meta.url)),
  },
  // The app never renders untrusted markup and never loads third-party scripts.
  // Tighten this into a real CSP once the API origin is known.
  poweredByHeader: false,
  transpilePackages: ['@numerusnexos/shared'],
};

export default nextConfig;
