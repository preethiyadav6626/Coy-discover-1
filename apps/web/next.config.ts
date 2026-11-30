import path from 'node:path';
import { loadEnvConfig } from '@next/env';
import type { NextConfig } from 'next';

// Single source of config: the monorepo-root .env (Next.js only reads apps/web/.env by default).
// forceReload=true: Next has already loaded (and cached) apps/web/.env before this file runs.
loadEnvConfig(
  path.resolve(__dirname, '../..'),
  process.env.NODE_ENV !== 'production',
  console,
  true,
);

const requiredPublicEnv = ['NEXT_PUBLIC_API_URL', 'NEXT_PUBLIC_DEMO_USER_NAME'] as const;
const missing = requiredPublicEnv.filter((key) => !process.env[key]);
if (missing.length > 0) {
  throw new Error(`Missing ${missing.join(', ')}. Define them in the root .env file.`);
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@coy/shared'],
  images: {
    unoptimized: true,
  },
  // Inline the root .env values into the browser bundle.
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_DEMO_USER_NAME: process.env.NEXT_PUBLIC_DEMO_USER_NAME,
  },
};

export default nextConfig;
