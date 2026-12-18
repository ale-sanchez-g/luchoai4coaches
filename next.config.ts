import type { NextConfig } from 'next';
import { cleanFreeKey, describeBadFreeKey, encodeFreeKey } from './src/lib/free-key';

const freeKeyName = process.env.GEMINI_KEY ? 'GEMINI_KEY' : 'GEMINI_FREE_API_KEY';
const freeKey = cleanFreeKey(process.env.GEMINI_KEY || process.env.GEMINI_FREE_API_KEY);
const badFreeKey = describeBadFreeKey(freeKey);
if (badFreeKey) {
  // Shown in the deploy log; the build still runs, so a new key shape never blocks a deploy.
  console.warn(`Warning: ${freeKeyName} does not look like a Gemini API key: ${badFreeKey}.`);
}

const nextConfig: NextConfig = {
  output: 'export',
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_FREE_KEY_ENC: encodeFreeKey(freeKey),
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
