import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@moni-labs/ui', '@moni-labs/ui-elements', '@moni-labs/ui-react'],
};

export default nextConfig;
